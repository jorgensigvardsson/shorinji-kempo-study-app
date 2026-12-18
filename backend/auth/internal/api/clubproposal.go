package api

import (
	"context"
	"log"
	"net/http"
	"sort"
	"strings"
	"time"

	"github.com/jorgensigvardsson/shorinji-kempo-study-app/backend/auth/internal/authz"
	"github.com/jorgensigvardsson/shorinji-kempo-study-app/backend/auth/internal/clubdirectory"
	"github.com/jorgensigvardsson/shorinji-kempo-study-app/backend/auth/internal/email"
	"github.com/jorgensigvardsson/shorinji-kempo-study-app/backend/auth/internal/store"
	"github.com/jorgensigvardsson/shorinji-kempo-study-app/backend/auth/internal/token"
)

func normalizeProposal(p *store.BranchProposal) bool {
	p.Name, p.City = strings.TrimSpace(p.Name), strings.TrimSpace(p.City)
	p.CountryCode = strings.ToUpper(strings.TrimSpace(p.CountryCode))
	p.DirectoryID = strings.TrimSpace(p.DirectoryID)
	if p.Name == "" || len([]rune(p.Name)) > 160 || len([]rune(p.City)) > 160 || !store.ValidCountryCode(p.CountryCode) {
		return false
	}
	if p.DirectoryID == "" && p.City == "" {
		return false
	}
	if len(p.DirectoryID) > 80 {
		return false
	}
	for _, c := range p.DirectoryID {
		if !(c >= 'a' && c <= 'z' || c >= 'A' && c <= 'Z' || c >= '0' && c <= '9' || c == '-') {
			return false
		}
	}
	return true
}

func requestScope(request *store.JoinRequest) authz.Scope {
	if request.ProposedBranch != nil {
		return authz.WSKO()
	}
	return authz.Branch(request.BranchID)
}

func (h *Handler) requestBranchName(request *store.JoinRequest) string {
	if branch, ok := h.orgs.Branch(request.BranchID); ok {
		return branch.Name
	}
	if p := request.ProposedBranch; p != nil {
		return strings.Join(nonempty(p.Name, p.City, p.CountryCode), " · ")
	}
	return ""
}

func nonempty(values ...string) []string {
	var result []string
	for _, v := range values {
		if v != "" {
			result = append(result, v)
		}
	}
	return result
}

// directoryProposal is a directory entry in the service's own words. The browser
// sends a name beside the id, and that name is never what gets stored.
func directoryProposal(id string) (*store.BranchProposal, bool) {
	club, ok := clubdirectory.Lookup(id)
	if !ok {
		return nil, false
	}
	return &store.BranchProposal{Name: club.Name, CountryCode: club.CountryCode,
		City: club.City, DirectoryID: club.ID}, true
}

// needsClubChoice reports whether an application names a club only in the
// applicant's own words. Nothing is ever created from those: an administrator
// says which club is meant, or describes the new one themselves.
func needsClubChoice(request *store.JoinRequest) bool {
	if request.ProposedBranch == nil || request.BranchID != "" {
		return false
	}
	_, known := directoryProposal(request.ProposedBranch.DirectoryID)
	return !known
}

// clubChoice is an administrator's answer to which club a typed-in one is: a
// branch the app already has, a directory entry, or a club the directory lacks.
// At most one is set.
type clubChoice struct {
	BranchID    string        `json:"branchId"`
	DirectoryID string        `json:"directoryId"`
	NewBranch   *unlistedClub `json:"newBranch"`
}

// unlistedClub is a club the directory does not have, in an administrator's
// words. FederationID is a pointer because an empty one is a choice — directly
// under WSKO — and a missing one is not.
type unlistedClub struct {
	Name         string  `json:"name"`
	CountryCode  string  `json:"countryCode"`
	City         string  `json:"city"`
	FederationID *string `json:"federationId"`
}

// applyClubChoice records the administrator's answer on the request, writing the
// refusal itself when there is none or it names nothing.
func (h *Handler) applyClubChoice(w http.ResponseWriter, claims *token.Claims, request *store.JoinRequest, choice clubChoice) bool {
	if !needsClubChoice(request) {
		// The applicant already named a known club, so there is nothing to
		// answer. A repeat after a partial approval also lands here, and the
		// club settled the first time stands.
		return true
	}
	answers := 0
	for _, given := range []bool{choice.BranchID != "", choice.DirectoryID != "", choice.NewBranch != nil} {
		if given {
			answers++
		}
	}
	switch {
	case answers == 0:
		writeJSONStatus(w, http.StatusConflict, map[string]string{"reason": "club_unresolved"})
		return false
	case answers > 1:
		http.Error(w, "choose one club", http.StatusBadRequest)
		return false
	case choice.NewBranch != nil:
		branch := h.createUnlistedBranch(w, claims, *choice.NewBranch)
		if branch == nil {
			return false
		}
		// Recorded at once, so that trying again after a failure further on finds
		// the club instead of creating it a second time.
		request.BranchID = branch.ID
		if err := h.joinRequests.Save(request); err != nil {
			http.Error(w, "could not save request", http.StatusInternalServerError)
			return false
		}
		return true
	case choice.BranchID != "":
		branch, ok := h.orgs.Branch(choice.BranchID)
		if !ok {
			http.Error(w, "no such branch", http.StatusBadRequest)
			return false
		}
		request.BranchID = branch.ID
		return true
	}
	proposal, ok := directoryProposal(choice.DirectoryID)
	if !ok {
		http.Error(w, "no such directory club", http.StatusBadRequest)
		return false
	}
	request.ProposedBranch = proposal
	return true
}

// createUnlistedBranch creates a branch for a club the directory lacks and asks
// the technical administrators to add it there, writing the refusal itself and
// returning nil when it may not be created.
//
// The branch is given a directory id of its own at once, and the same id goes
// out in the mail. Once the entry is in the directory the two are already
// linked, so nobody has to remember to connect them.
func (h *Handler) createUnlistedBranch(w http.ResponseWriter, claims *token.Claims, club unlistedClub) *store.OrgNode {
	p := store.BranchProposal{Name: club.Name, CountryCode: club.CountryCode, City: club.City}
	if club.FederationID == nil || !normalizeProposal(&p) {
		http.Error(w, "invalid club details", http.StatusBadRequest)
		return nil
	}
	federationID := strings.TrimSpace(*club.FederationID)
	if !h.mayPlaceBranchIn(w, claims, federationID) {
		return nil
	}
	// The one thing this must not be is a way around the directory.
	listed := clubdirectory.Contains(p.Name, p.CountryCode)
	for _, branch := range h.orgs.Branches() {
		country := branch.CountryCode
		if country == "" {
			// Branches from before countries were recorded: a federation's id
			// is its country's code.
			country, _, _ = strings.Cut(branch.FederationID, "-")
		}
		listed = listed || country == p.CountryCode && strings.EqualFold(branch.Name, p.Name)
	}
	if listed {
		writeJSONStatus(w, http.StatusConflict, map[string]string{"reason": "club_listed"})
		return nil
	}
	if !h.unlistedLimiter.Allow() {
		http.Error(w, "too many requests", http.StatusTooManyRequests)
		return nil
	}

	id, err := store.NewUUID()
	if err != nil {
		http.Error(w, "internal server error", http.StatusInternalServerError)
		return nil
	}
	if p.DirectoryID, err = store.NewUUID(); err != nil {
		http.Error(w, "internal server error", http.StatusInternalServerError)
		return nil
	}
	now := time.Now().UTC().Format(time.RFC3339)
	branch := &store.OrgNode{ID: id, Type: store.NodeBranch, Name: p.Name, FederationID: federationID,
		CountryCode: p.CountryCode, City: p.City, DirectoryID: p.DirectoryID,
		ReviewedAt: now, ReviewedBy: claims.Subject, CreatedAt: now, UpdatedAt: now}
	if err := h.orgs.Save(branch); err != nil {
		log.Printf("createUnlistedBranch %s: %v", id, err)
		http.Error(w, "could not save club", http.StatusInternalServerError)
		return nil
	}
	log.Printf("admin %s created branch %s (%s), which the club directory lacks (directory id %s)",
		claims.Subject, id, p.Name, p.DirectoryID)
	h.announceUnlistedBranch(claims, branch)
	return branch
}

// announceUnlistedBranch mails every technical administrator the entry to add to
// the directory. Best-effort, like the other notices: the branch exists either
// way, and the log line above carries what is needed to add it by hand.
func (h *Handler) announceUnlistedBranch(claims *token.Claims, branch *store.OrgNode) {
	records, err := h.roles.ListAll()
	if err != nil {
		log.Printf("announceUnlistedBranch: %v", err)
		return
	}
	var recipients []string
	for _, rec := range records {
		if rec.ID != "" && containsRole(rec.Roles, authz.RoleAdmin) {
			recipients = append(recipients, rec.ID)
		}
	}
	if len(recipients) == 0 {
		log.Printf("WARNING: nobody to tell that the club directory lacks %q", branch.Name)
		return
	}
	sort.Strings(recipients)

	entry, err := clubdirectory.SourceEntry(clubdirectory.Club{ID: branch.DirectoryID, Name: branch.Name,
		CountryCode: branch.CountryCode, City: branch.City}, branch.CreatedAt[:len("2006-01-02")])
	if err != nil {
		log.Printf("announceUnlistedBranch: %v", err)
		return
	}
	notice := email.UnlistedClubNotice{CreatedBy: claims.Email, ClubName: branch.Name,
		Location: branch.City + ", " + branch.CountryCode, Organization: "WSKO", DirectoryEntry: entry}
	if federation, ok := h.orgs.Federation(branch.FederationID); ok {
		notice.Organization = federation.Name
	}
	for _, group := range h.groupByLanguage(recipients) {
		if err := h.mailer.SendUnlistedClubNotice(context.Background(), group.addresses, group.language, notice); err != nil {
			log.Printf("announceUnlistedBranch: notify %v: %v", group.addresses, err)
		}
	}
}

// branchForDirectory finds the branch already standing for a directory entry.
func (h *Handler) branchForDirectory(id string) (store.OrgNode, bool) {
	for _, candidate := range h.orgs.AllBranches() {
		if directoryReference(candidate, id) {
			if branch, ok := h.orgs.Branch(candidate.ID); ok {
				return branch, true
			}
		}
	}
	return store.OrgNode{}, false
}

// Account approval creates or reuses the chosen directory club without waiting
// for the independent review of where it belongs. A country never implies a
// federation. Call applyClubChoice first: it settles typed-in clubs.
func (h *Handler) resolveProposedBranch(w http.ResponseWriter, request *store.JoinRequest) bool {
	if request.ProposedBranch == nil {
		return true
	}
	if request.BranchID != "" {
		request.BranchID = h.orgs.CanonicalBranchID(request.BranchID)
		return true
	}
	p, ok := directoryProposal(request.ProposedBranch.DirectoryID)
	if !ok {
		writeJSONStatus(w, http.StatusConflict, map[string]string{"reason": "club_unresolved"})
		return false
	}
	if branch, ok := h.branchForDirectory(p.DirectoryID); ok {
		request.BranchID = branch.ID
	} else {
		id, err := store.NewUUID()
		if err != nil {
			http.Error(w, "internal server error", http.StatusInternalServerError)
			return false
		}
		now := time.Now().UTC().Format(time.RFC3339)
		branch := &store.OrgNode{ID: id, Type: store.NodeBranch, Name: p.Name,
			CountryCode: p.CountryCode, City: p.City, DirectoryID: p.DirectoryID,
			ReviewPending: true, CreatedAt: now, UpdatedAt: now}
		if err := h.orgs.Save(branch); err != nil {
			http.Error(w, "could not save club", http.StatusInternalServerError)
			return false
		}
		request.BranchID = id
	}
	if err := h.joinRequests.Save(request); err != nil {
		http.Error(w, "could not save request", http.StatusInternalServerError)
		return false
	}
	return true
}

func directoryReference(branch store.OrgNode, id string) bool {
	if branch.DirectoryID == id {
		return true
	}
	for _, alias := range branch.DirectoryAliases {
		if alias == id {
			return true
		}
	}
	return false
}
