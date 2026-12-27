package api

import (
	"log"
	"net/http"
	"sort"
	"strings"

	"github.com/jorgensigvardsson/shorinji-kempo-study-app/backend/auth/internal/authz"
	"github.com/jorgensigvardsson/shorinji-kempo-study-app/backend/auth/internal/store"
)

// orgAdmin is somebody who administers one level of the organization. Name is
// empty for a role granted to an address that has no account yet, and ID is set
// only when the caller may open that person's page.
type orgAdmin struct {
	ID    string `json:"id,omitempty"`
	Name  string `json:"name"`
	Email string `json:"email"`
}

// adminFederationAdmins lists who administers a federation, to those who
// administer it themselves. The federation's page is open to everybody; these
// names and addresses are not.
func (h *Handler) adminFederationAdmins(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")
	if _, ok := h.orgs.Federation(id); !ok {
		// Still asks for a session first, so that the answer tells a stranger
		// nothing.
		if h.requireAnyAdmin(w, r) != nil {
			http.Error(w, "federation not found", http.StatusNotFound)
		}
		return
	}
	h.listHolders(w, r, authz.Federation(id), authz.FederationAdmin(id))
}

// adminWSKOAdmins lists who administers WSKO. Technical administrators are not
// among them: `admin` covers everything WSKO does, but it is a role in the
// application rather than in the organization.
func (h *Handler) adminWSKOAdmins(w http.ResponseWriter, r *http.Request) {
	h.listHolders(w, r, authz.WSKO(), authz.RoleWSKOAdmin)
}

// listHolders answers with everybody holding exactly this role, as opposed to
// everybody whose roles happen to cover the same scope.
func (h *Handler) listHolders(w http.ResponseWriter, r *http.Request, scope authz.Scope, role string) {
	claims := h.requireAnyAdmin(w, r)
	if claims == nil {
		return
	}
	if !h.covers(claims, scope) {
		http.Error(w, "not found", http.StatusNotFound)
		return
	}
	records, err := h.roles.ListAll()
	if err != nil {
		log.Printf("listHolders %s: roles: %v", role, err)
		http.Error(w, "internal server error", http.StatusInternalServerError)
		return
	}
	// Roles are keyed by address and users by id, so matching them up is a scan,
	// for the reasons given at groupByLanguage.
	users, err := h.users.List()
	if err != nil {
		log.Printf("listHolders %s: users: %v", role, err)
		http.Error(w, "internal server error", http.StatusInternalServerError)
		return
	}
	byEmail := make(map[string]*store.User, len(users))
	for _, u := range users {
		byEmail[store.NormalizeEmail(u.Email)] = u
	}

	out := []orgAdmin{}
	for _, rec := range records {
		if rec.ID == "" || !containsRole(rec.Roles, role) {
			continue
		}
		admin := orgAdmin{Email: rec.ID}
		if u := byEmail[store.NormalizeEmail(rec.ID)]; u != nil {
			admin.Name, admin.Email = u.DisplayName, u.Email
			if h.canSee(claims, u) {
				admin.ID = u.ID
			}
		}
		out = append(out, admin)
	}
	sort.Slice(out, func(i, j int) bool {
		a, b := strings.ToLower(out[i].Name), strings.ToLower(out[j].Name)
		if a != b {
			return a < b
		}
		return out[i].Email < out[j].Email
	})
	writeJSON(w, out)
}
