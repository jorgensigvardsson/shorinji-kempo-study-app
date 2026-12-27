package api

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/jorgensigvardsson/shorinji-kempo-study-app/backend/auth/internal/authz"
	"github.com/jorgensigvardsson/shorinji-kempo-study-app/backend/auth/internal/store"
)

func TestOrgAdmins(t *testing.T) {
	h := newTestHandler(t, &fakeSender{})
	seedOrganization(t, h)
	seedUser(t, h, &store.User{ID: "fed", Email: "Fed@example.org", DisplayName: "Fed Admin", BranchID: "karlstad"})
	seedUser(t, h, &store.User{ID: "wsko", Email: "wsko@example.org", DisplayName: "WSKO Admin", BranchID: "karlstad"})
	seedUser(t, h, &store.User{ID: "tech", Email: "tech@example.org", DisplayName: "Tech Admin", BranchID: "karlstad"})
	h.roles.SetRoles("fed@example.org", []string{authz.FederationAdmin("SE")})
	h.roles.SetRoles("invited@example.org", []string{authz.FederationAdmin("SE")})
	h.roles.SetRoles("elsewhere@example.org", []string{authz.FederationAdmin("NO")})
	h.roles.SetRoles("branch@example.org", []string{authz.BranchAdmin("karlstad")})
	h.roles.SetRoles("wsko@example.org", []string{authz.RoleWSKOAdmin})
	h.roles.SetRoles("tech@example.org", []string{authz.RoleAdmin})

	ask := func(federation string, roles ...string) (int, []orgAdmin) {
		rec := httptest.NewRecorder()
		r := authedRequest(t, h, http.MethodGet, "/x", "caller", "caller@example.org", roles, nil)
		if federation == "" {
			h.adminWSKOAdmins(rec, r)
		} else {
			r.SetPathValue("id", federation)
			h.adminFederationAdmins(rec, r)
		}
		var out []orgAdmin
		if rec.Code == http.StatusOK {
			if err := json.Unmarshal(rec.Body.Bytes(), &out); err != nil {
				t.Fatal(err)
			}
		}
		return rec.Code, out
	}

	// Only the federation's own, and a role waiting for an account has no name.
	code, admins := ask("SE", authz.FederationAdmin("SE"))
	if code != http.StatusOK || len(admins) != 2 ||
		admins[0] != (orgAdmin{Email: "invited@example.org"}) ||
		admins[1] != (orgAdmin{ID: "fed", Name: "Fed Admin", Email: "Fed@example.org"}) {
		t.Errorf("federation admins: %d %+v", code, admins)
	}
	// A technical admin may look, and is not on the list.
	code, admins = ask("", authz.RoleAdmin)
	if code != http.StatusOK || len(admins) != 1 || admins[0].ID != "wsko" {
		t.Errorf("WSKO admins: %d %+v", code, admins)
	}

	// The pages are open to all; who administers them is not.
	for name, c := range map[string]struct {
		federation string
		roles      []string
	}{
		"branch admin, own federation": {"SE", []string{authz.BranchAdmin("karlstad")}},
		"federation admin, other":      {"NO", []string{authz.FederationAdmin("SE")}},
		"federation admin, WSKO":       {"", []string{authz.FederationAdmin("SE")}},
		"technical admin, no such":     {"XX", []string{authz.RoleAdmin}},
	} {
		if code, _ := ask(c.federation, c.roles...); code != http.StatusNotFound {
			t.Errorf("%s: %d, want 404", name, code)
		}
	}
	if code, _ := ask("SE"); code == http.StatusOK {
		t.Error("an ordinary member was shown the list")
	}
}
