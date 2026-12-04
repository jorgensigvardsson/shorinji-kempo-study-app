package api

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/jorgensigvardsson/shorinji-kempo-study-app/backend/auth/internal/authz"
	"github.com/jorgensigvardsson/shorinji-kempo-study-app/backend/auth/internal/store"
	"github.com/jorgensigvardsson/shorinji-kempo-study-app/backend/auth/internal/token"
	"github.com/jorgensigvardsson/shorinji-kempo-study-app/backend/shared/ratelimit"
)

func proposeClub(t *testing.T, h *Handler, email string) {
	t.Helper()
	rec := applyAs(t, h, ticketFor(t, h, email, "New Person"), map[string]any{
		"name": "New Person", "language": "sv",
		"proposedBranch": store.BranchProposal{Name: "New club", CountryCode: "SE", City: "Umeå"},
	})
	if rec.Code != http.StatusNoContent {
		t.Fatalf("propose: %d %s", rec.Code, rec.Body.String())
	}
}

func approveClub(t *testing.T, h *Handler, email string, body any) *httptest.ResponseRecorder {
	t.Helper()
	r := authedRequest(t, h, http.MethodPost, "/auth/admin/requests/x/approve", "admin", "admin@example.org", []string{authz.RoleAdmin}, body)
	r.SetPathValue("email", email)
	rec := httptest.NewRecorder()
	h.adminApproveRequest(rec, r)
	return rec
}

func TestClubProposal_WaitsForRootReviewAndNotifies(t *testing.T) {
	sender := &fakeSender{}
	h := newTestHandler(t, sender)
	seedOrganization(t, h)
	h.roles.SetRoles("global@example.org", []string{authz.RoleAdmin})
	h.roles.SetRoles("federation@example.org", []string{authz.FederationAdmin("SE")})
	before := len(h.orgs.Branches())
	proposeClub(t, h, "new@example.org")
	if len(h.orgs.Branches()) != before {
		t.Fatal("application created an approved club")
	}
	if user, _ := h.users.FindByLinkedIdentity(emailProviderName, "new@example.org"); user != nil {
		t.Fatal("application created an account")
	}
	if len(sender.noticeTo) != 1 || sender.noticeTo[0] != "global@example.org" {
		t.Fatalf("notified %v", sender.noticeTo)
	}
	if !strings.Contains(sender.notice.BranchName, "SE") || !strings.Contains(sender.notice.BranchName, "Umeå") {
		t.Fatalf("missing location: %+v", sender.notice)
	}
	for _, roles := range [][]string{{authz.BranchAdmin("karlstad")}, {authz.FederationAdmin("SE")}} {
		for _, approve := range []bool{false, true} {
			if code := decide(t, h, "/x", "new@example.org", roles, approve); code != http.StatusNotFound {
				t.Fatalf("unscoped decision: %d", code)
			}
		}
		rec := httptest.NewRecorder()
		h.adminListRequests(rec, authedRequest(t, h, http.MethodGet, "/auth/admin/requests", "admin", "admin@example.org", roles, nil))
		var requests []adminRequest
		if err := json.Unmarshal(rec.Body.Bytes(), &requests); err != nil || len(requests) != 0 {
			t.Fatalf("proposal leaked: %s", rec.Body.String())
		}
	}
	if rec := approveClub(t, h, "new@example.org", nil); rec.Code != http.StatusNoContent {
		t.Fatalf("account approval without club review: %d", rec.Code)
	}
	user, _ := h.users.FindByLinkedIdentity(emailProviderName, "new@example.org")
	if user == nil || user.BranchID == "" {
		t.Fatal("approved person has no usable account")
	}
	branch, _ := h.orgs.Branch(user.BranchID)
	if !branch.ReviewPending || branch.Name != "New club" {
		t.Fatalf("chosen club not retained: %+v", branch)
	}
	if len(h.orgs.Branches()) != before+1 {
		t.Fatal("missing provisional club")
	}
}

func resolveClub(t *testing.T, h *Handler, id string, body any, roles ...string) *httptest.ResponseRecorder {
	t.Helper()
	if len(roles) == 0 {
		roles = []string{authz.RoleAdmin}
	}
	r := authedRequest(t, h, http.MethodPost, "/auth/admin/club-reviews/"+id+"/resolve", "admin", "admin@example.org", roles, body)
	r.SetPathValue("id", id)
	rec := httptest.NewRecorder()
	h.adminResolveClubReview(rec, r)
	return rec
}

func reviewsFor(t *testing.T, h *Handler, roles ...string) []clubReview {
	t.Helper()
	r := authedRequest(t, h, http.MethodGet, "/auth/admin/club-reviews", "admin", "admin@example.org", roles, nil)
	rec := httptest.NewRecorder()
	h.adminListClubReviews(rec, r)
	if rec.Code != http.StatusOK {
		t.Fatalf("list reviews: %d", rec.Code)
	}
	var result []clubReview
	if err := json.Unmarshal(rec.Body.Bytes(), &result); err != nil {
		t.Fatal(err)
	}
	return result
}

func TestClubProposal_ApprovalAndReviewAreIndependent(t *testing.T) {
	sender := &fakeSender{}
	h := newTestHandler(t, sender)
	seedOrganization(t, h)
	proposeClub(t, h, "new@example.org")
	if rec := approveClub(t, h, "new@example.org", nil); rec.Code != http.StatusNoContent {
		t.Fatalf("approve: %d", rec.Code)
	}
	user, _ := h.users.FindByLinkedIdentity(emailProviderName, "new@example.org")
	if user == nil {
		t.Fatal("no account before club review")
	}
	originalID := user.ID
	reviews := reviewsFor(t, h, authz.RoleAdmin)
	if len(reviews) != 1 || reviews[0].MemberCount != 1 || reviews[0].Kind != "new" {
		t.Fatalf("reviews: %+v", reviews)
	}
	if len(reviewsFor(t, h, authz.FederationAdmin("SE"))) != 0 {
		t.Fatal("country granted federation review authority")
	}
	// An approved person can sign in before any club-data review.
	start := postJSON(t, h.emailStart, "/auth/email/start", map[string]string{"email": "new@example.org", "language": "sv"})
	if start.Code != http.StatusOK {
		t.Fatalf("start login: %d", start.Code)
	}
	login := postJSON(t, h.emailVerify, "/auth/email/verify", map[string]string{"email": "new@example.org", "code": sender.code})
	if login.Code != http.StatusNoContent || strings.Contains(login.Body.String(), "join_required") {
		t.Fatalf("review blocked login: %d %s", login.Code, login.Body.String())
	}
	body := map[string]any{"newBranch": map[string]string{"name": "Reviewed club", "city": "Umeå", "countryCode": "SE", "federationId": "SE"}}
	if rec := resolveClub(t, h, user.BranchID, body, authz.BranchAdmin("karlstad")); rec.Code != http.StatusNotFound {
		t.Fatalf("outsider review: %d", rec.Code)
	}
	if rec := resolveClub(t, h, user.BranchID, body); rec.Code != http.StatusNoContent {
		t.Fatalf("review: %d %s", rec.Code, rec.Body.String())
	}
	branch, _ := h.orgs.Branch(user.BranchID)
	if branch.ReviewPending || branch.Name != "Reviewed club" || branch.FederationID != "SE" {
		t.Fatalf("reviewed branch: %+v", branch)
	}
	after, _ := h.users.FindByID(originalID)
	if after == nil || after.ID != originalID || after.BranchID != user.BranchID {
		t.Fatal("review changed account identity")
	}
	if len(reviewsFor(t, h, authz.RoleAdmin)) != 0 {
		t.Fatal("finished review still pending")
	}
}

func TestClubProposal_RejectsInvalidInput(t *testing.T) {
	h := newTestHandler(t, &fakeSender{})
	seedOrganization(t, h)
	for _, p := range []store.BranchProposal{
		{Name: "Club", CountryCode: "XX", City: "Town"},
		{Name: "Club", CountryCode: "SE"},
		{Name: " ", CountryCode: "SE", City: "Town"},
		{Name: strings.Repeat("a", 161), CountryCode: "SE", City: "Town"},
		{Name: "Club", CountryCode: "SE", City: "Town", DirectoryID: "../../bad"},
	} {
		rec := applyAs(t, h, ticketFor(t, h, "new@example.org", "New"), map[string]any{"proposedBranch": p})
		if rec.Code != http.StatusBadRequest {
			t.Fatalf("accepted %+v: %d", p, rec.Code)
		}
	}
	rec := applyAs(t, h, ticketFor(t, h, "new@example.org", "New"), map[string]any{
		"branchId": "karlstad", "proposedBranch": store.BranchProposal{Name: "Club", CountryCode: "SE", City: "Town"},
	})
	if rec.Code != http.StatusBadRequest {
		t.Fatal("accepted ambiguous destination")
	}
}

func TestClubProposal_DirectoryIdentitySharesOneReview(t *testing.T) {
	h := newTestHandler(t, &fakeSender{})
	seedOrganization(t, h)
	before := len(h.orgs.Branches())
	for _, email := range []string{"first@example.org", "second@example.org"} {
		rec := applyAs(t, h, ticketFor(t, h, email, "New"), map[string]any{
			"proposedBranch": store.BranchProposal{Name: "Directory club", CountryCode: "JP", DirectoryID: "source-identity"},
		})
		if rec.Code != http.StatusNoContent {
			t.Fatalf("apply: %d", rec.Code)
		}
		rec = approveClub(t, h, email, nil)
		if rec.Code != http.StatusNoContent {
			t.Fatalf("approve: %d %s", rec.Code, rec.Body.String())
		}
	}
	reviews := reviewsFor(t, h, authz.RoleAdmin)
	if len(reviews) != 1 || reviews[0].MemberCount != 2 {
		t.Fatalf("expected one shared review: %+v", reviews)
	}
	one, _ := h.users.FindByLinkedIdentity(emailProviderName, "first@example.org")
	two, _ := h.users.FindByLinkedIdentity(emailProviderName, "second@example.org")
	if one == nil || two == nil || one.BranchID != two.BranchID || len(h.orgs.Branches()) != before+1 {
		t.Fatalf("directory entry split across clubs: %+v %+v", one, two)
	}
}

func TestClubProposal_DeclineCreatesNothing(t *testing.T) {
	h := newTestHandler(t, &fakeSender{})
	seedOrganization(t, h)
	proposeClub(t, h, "new@example.org")
	before := len(h.orgs.Branches())
	if code := decide(t, h, "/x", "new@example.org", []string{authz.RoleWSKOAdmin}, false); code != http.StatusNoContent {
		t.Fatalf("deny: %d", code)
	}
	if len(h.orgs.Branches()) != before {
		t.Fatal("refusal created a club")
	}
}

func TestClubProposal_LinksDirectoryWithoutRewritingAccounts(t *testing.T) {
	h := newTestHandler(t, &fakeSender{})
	seedOrganization(t, h)
	rec := applyAs(t, h, ticketFor(t, h, "new@example.org", "New"), map[string]any{
		"proposedBranch": store.BranchProposal{Name: "Karlstad", CountryCode: "SE", DirectoryID: "directory-karlstad"},
	})
	if rec.Code != http.StatusNoContent {
		t.Fatalf("apply: %d", rec.Code)
	}
	if rec = approveClub(t, h, "new@example.org", nil); rec.Code != http.StatusNoContent {
		t.Fatalf("approve: %d", rec.Code)
	}
	before, _ := h.users.FindByLinkedIdentity(emailProviderName, "new@example.org")
	sourceID, userID := before.BranchID, before.ID
	rec = resolveClub(t, h, sourceID, map[string]string{"branchId": "karlstad"})
	if rec.Code != http.StatusNoContent {
		t.Fatalf("link: %d %s", rec.Code, rec.Body.String())
	}
	after, _ := h.users.FindByID(userID)
	if after == nil || after.ID != userID || after.Email != before.Email || after.DisplayName != before.DisplayName || after.BranchID != "karlstad" {
		t.Fatalf("account lost or rewritten incorrectly: %+v", after)
	}
	alias, ok := h.orgs.Node(sourceID)
	if !ok || alias.ID != sourceID || alias.MergedInto != "karlstad" {
		t.Fatalf("old identity was not retained: %+v", alias)
	}
	listed, err := h.users.ListByBranches([]string{"karlstad"})
	found := false
	for _, member := range listed {
		if member.ID == userID {
			found = true
		}
	}
	if err != nil || !found {
		t.Fatalf("merged member absent: %+v %v", listed, err)
	}
	counts, _ := h.users.CountByBranches([]string{"karlstad"})
	if counts["karlstad"] != len(listed) {
		t.Fatalf("merged count: %v", counts)
	}
	if !h.covers(&token.Claims{Roles: []string{authz.BranchAdmin("karlstad")}}, authz.Branch(sourceID)) {
		t.Fatal("canonical admin cannot cover retained alias")
	}
	rec = applyAs(t, h, ticketFor(t, h, "later@example.org", "Later"), map[string]any{
		"proposedBranch": store.BranchProposal{Name: "Karlstad", CountryCode: "SE", DirectoryID: "directory-karlstad"},
	})
	if rec.Code != http.StatusNoContent {
		t.Fatal(rec.Code)
	}
	if rec = approveClub(t, h, "later@example.org", nil); rec.Code != http.StatusNoContent {
		t.Fatal(rec.Code)
	}
	later, _ := h.users.FindByLinkedIdentity(emailProviderName, "later@example.org")
	if later == nil || later.BranchID != "karlstad" || len(reviewsFor(t, h, authz.RoleAdmin)) != 0 {
		t.Fatal("linked directory entry reopened a duplicate club review")
	}
	pub := httptest.NewRecorder()
	h.publicBranches(pub, httptest.NewRequest(http.MethodGet, "/auth/org/branches", nil))
	var branches []publicBranch
	json.Unmarshal(pub.Body.Bytes(), &branches)
	for _, branch := range branches {
		if branch.ID == sourceID {
			t.Fatal("merged duplicate still published")
		}
		if branch.ID == "karlstad" && !directoryReference(store.OrgNode{DirectoryID: branch.DirectoryID, DirectoryAliases: branch.DirectoryAliases}, "directory-karlstad") {
			t.Fatal("directory link lost")
		}
	}
}

func TestClubReview_RejectsInvalidChangesAndRoleExpansion(t *testing.T) {
	h := newTestHandler(t, &fakeSender{})
	seedOrganization(t, h)
	proposeClub(t, h, "new@example.org")
	if rec := approveClub(t, h, "new@example.org", nil); rec.Code != http.StatusNoContent {
		t.Fatal(rec.Code)
	}
	user, _ := h.users.FindByLinkedIdentity(emailProviderName, "new@example.org")
	for _, body := range []any{
		map[string]any{"newBranch": map[string]string{"name": "Club", "city": "Town", "countryCode": "XX", "federationId": ""}},
		map[string]any{"newBranch": map[string]string{"name": "Club", "city": "Town", "countryCode": "SE"}},
		map[string]any{"newBranch": map[string]string{"name": "Club", "city": "Town", "countryCode": "SE", "federationId": "MISSING"}},
		map[string]string{"branchId": user.BranchID},
	} {
		if rec := resolveClub(t, h, user.BranchID, body); rec.Code != http.StatusBadRequest {
			t.Fatalf("invalid review: %d %s", rec.Code, rec.Body.String())
		}
	}
	h.roles.SetRoles("club-admin@example.org", []string{authz.BranchAdmin(user.BranchID)})
	rec := resolveClub(t, h, user.BranchID, map[string]string{"branchId": "karlstad"})
	if rec.Code != http.StatusConflict {
		t.Fatalf("role-expanding merge: %d", rec.Code)
	}
	source, _ := h.orgs.Node(user.BranchID)
	if source.MergedInto != "" || !source.ReviewPending {
		t.Fatal("invalid review changed the source")
	}
}

func TestClubReview_EndpointsShareIPRateLimit(t *testing.T) {
	h := newTestHandler(t, &fakeSender{})
	h.limiter = ratelimit.New(0.001, 1)
	mux := http.NewServeMux()
	h.Register(mux)
	read := authedRequest(t, h, http.MethodGet, "/auth/admin/club-reviews", "admin", "admin@example.org", []string{authz.RoleAdmin}, nil)
	first := httptest.NewRecorder()
	mux.ServeHTTP(first, read)
	if first.Code != http.StatusOK {
		t.Fatalf("read: %d", first.Code)
	}
	change := authedRequest(t, h, http.MethodPost, "/auth/admin/club-reviews/missing/resolve", "admin", "admin@example.org", []string{authz.RoleAdmin}, map[string]string{})
	change.Header.Set("Origin", h.frontendURL)
	second := httptest.NewRecorder()
	mux.ServeHTTP(second, change)
	if second.Code != http.StatusTooManyRequests {
		t.Fatalf("write did not share rate limiter: %d", second.Code)
	}
}
