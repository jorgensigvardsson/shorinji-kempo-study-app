package api

import (
	"net/http"
	"strings"
	"time"

	"github.com/jorgensigvardsson/shorinji-kempo-study-app/backend/auth/internal/authz"
	"github.com/jorgensigvardsson/shorinji-kempo-study-app/backend/auth/internal/store"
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

// Account approval creates or reuses the chosen club without waiting for the
// independent club-data review. A country never implies a federation.
func (h *Handler) resolveProposedBranch(w http.ResponseWriter, r *http.Request, request *store.JoinRequest) bool {
	if request.ProposedBranch == nil {
		return true
	}
	if request.BranchID != "" {
		request.BranchID = h.orgs.CanonicalBranchID(request.BranchID)
		return true
	}
	p := request.ProposedBranch
	for _, candidate := range h.orgs.AllBranches() {
		directoryMatch := p.DirectoryID != "" && directoryReference(candidate, p.DirectoryID)
		manualMatch := p.DirectoryID == "" && strings.EqualFold(candidate.Name, p.Name) &&
			candidate.CountryCode == p.CountryCode && strings.EqualFold(candidate.City, p.City)
		if !directoryMatch && !manualMatch {
			continue
		}
		branch, ok := h.orgs.Branch(candidate.ID)
		if !ok {
			continue
		}
		request.BranchID = branch.ID
		if directoryMatch && candidate.ID == branch.ID && candidate.DirectoryID == p.DirectoryID && !branch.ReviewPending && branch.ProposedCorrection == nil &&
			(!strings.EqualFold(branch.Name, p.Name) || branch.CountryCode != p.CountryCode || p.City != "" && !strings.EqualFold(branch.City, p.City)) {
			correction := *p
			branch.ProposedCorrection = &correction
			if err := h.orgs.Save(&branch); err != nil {
				http.Error(w, "could not save club review", http.StatusInternalServerError)
				return false
			}
		}
		break
	}
	if request.BranchID == "" {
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
