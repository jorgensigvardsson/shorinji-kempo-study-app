package api

import (
	"encoding/json"
	"net/http"
	"time"

	"github.com/jorgensigvardsson/shorinji-kempo-study-app/backend/auth/internal/authz"
	"github.com/jorgensigvardsson/shorinji-kempo-study-app/backend/auth/internal/store"
)

type clubReview struct {
	ID           string               `json:"id"`
	Kind         string               `json:"kind"`
	Proposal     store.BranchProposal `json:"proposal"`
	FederationID string               `json:"federationId"`
	MemberCount  int                  `json:"memberCount"`
}

func (h *Handler) adminListClubReviews(w http.ResponseWriter, r *http.Request) {
	claims := h.requireAnyAdmin(w, r)
	if claims == nil {
		return
	}
	out := []clubReview{}
	if !h.covers(claims, authz.WSKO()) {
		writeJSON(w, out)
		return
	}
	for _, branch := range h.orgs.Branches() {
		if !branch.ReviewPending && branch.ProposedCorrection == nil {
			continue
		}
		item := clubReview{ID: branch.ID, Kind: "new", FederationID: branch.FederationID,
			Proposal: store.BranchProposal{Name: branch.Name, CountryCode: branch.CountryCode, City: branch.City, DirectoryID: branch.DirectoryID}}
		if branch.ProposedCorrection != nil {
			item.Kind = "correction"
			item.Proposal = *branch.ProposedCorrection
		}
		out = append(out, item)
	}
	ids := []string{}
	for _, item := range out {
		ids = append(ids, item.ID)
	}
	if len(ids) > 0 {
		counts, err := h.users.CountByBranches(ids)
		if err != nil {
			http.Error(w, "could not count club members", http.StatusInternalServerError)
			return
		}
		for i := range out {
			out[i].MemberCount = counts[out[i].ID]
		}
	}
	writeJSON(w, out)
}

// Resolving a club changes its data or establishes a retained identity alias.
// It never approves an account, deletes user data, or rewrites personal documents.
func (h *Handler) adminResolveClubReview(w http.ResponseWriter, r *http.Request) {
	h.joinApprovalMu.Lock()
	defer h.joinApprovalMu.Unlock()
	claims := h.requireAnyAdmin(w, r)
	if claims == nil {
		return
	}
	if !h.covers(claims, authz.WSKO()) {
		http.Error(w, "not found", http.StatusNotFound)
		return
	}
	source, ok := h.orgs.Node(r.PathValue("id"))
	if !ok || !source.IsBranch() || source.MergedInto != "" || !source.ReviewPending && source.ProposedCorrection == nil {
		http.Error(w, "review not found", http.StatusNotFound)
		return
	}
	var decision struct {
		BranchID  string `json:"branchId"`
		NewBranch *struct {
			store.BranchProposal
			FederationID *string `json:"federationId"`
		} `json:"newBranch"`
	}
	if err := json.NewDecoder(http.MaxBytesReader(w, r.Body, 8192)).Decode(&decision); err != nil ||
		(decision.BranchID == "") == (decision.NewBranch == nil) {
		http.Error(w, "choose a reviewed club or existing branch", http.StatusBadRequest)
		return
	}
	now := time.Now().UTC().Format(time.RFC3339)
	if decision.BranchID != "" {
		target, ok := h.orgs.Branch(decision.BranchID)
		if !ok || target.ID == source.ID {
			http.Error(w, "invalid destination", http.StatusBadRequest)
			return
		}
		roles, err := h.roles.ListAll()
		if err != nil {
			http.Error(w, "could not check club roles", http.StatusInternalServerError)
			return
		}
		for _, record := range roles {
			for _, id := range h.orgs.BranchIdentities(source.ID) {
				if containsRole(record.Roles, authz.BranchAdmin(id)) {
					writeJSONStatus(w, http.StatusConflict, map[string]string{"reason": "club_has_admins"})
					return
				}
			}
		}
		for _, id := range append([]string{source.DirectoryID}, source.DirectoryAliases...) {
			if id != "" && !directoryReference(target, id) {
				target.DirectoryAliases = append(target.DirectoryAliases, id)
			}
		}
		target.UpdatedAt = now
		if err := h.orgs.Save(&target); err != nil {
			http.Error(w, "could not link directory", http.StatusInternalServerError)
			return
		}
		source.MergedInto = target.ID
	} else {
		n := decision.NewBranch
		n.DirectoryID = source.DirectoryID
		if source.ProposedCorrection != nil {
			n.DirectoryID = source.ProposedCorrection.DirectoryID
		}
		if n.FederationID == nil || !normalizeProposal(&n.BranchProposal) {
			http.Error(w, "invalid club details", http.StatusBadRequest)
			return
		}
		if *n.FederationID != "" {
			if _, ok := h.orgs.Federation(*n.FederationID); !ok {
				http.Error(w, "no such federation", http.StatusBadRequest)
				return
			}
		}
		source.Name, source.CountryCode, source.City = n.Name, n.CountryCode, n.City
		source.FederationID = *n.FederationID
	}
	source.ReviewPending, source.ProposedCorrection = false, nil
	source.ReviewedAt, source.ReviewedBy, source.UpdatedAt = now, claims.Subject, now
	if err := h.orgs.Save(&source); err != nil {
		http.Error(w, "could not save review", http.StatusInternalServerError)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}
