package api

import (
	"bytes"
	"encoding/json"
	"io"
	"net/http"
	"net/http/cookiejar"
	"net/http/httptest"
	"net/url"
	"strings"
	"testing"
	"time"

	"github.com/jorgensigvardsson/shorinji-kempo-study-app/backend/auth/internal/authz"
	"github.com/jorgensigvardsson/shorinji-kempo-study-app/backend/auth/internal/store"
	"github.com/jorgensigvardsson/shorinji-kempo-study-app/backend/auth/internal/token"
	"github.com/jorgensigvardsson/shorinji-kempo-study-app/backend/shared/ratelimit"
)

func approvedWelcome(t *testing.T) (*Handler, *fakeSender, string, *store.User) {
	t.Helper()
	sender := &fakeSender{}
	h := newTestHandler(t, sender)
	seedOrganization(t, h)
	address := "welcome@example.org"
	if got := applyAs(t, h, ticketFor(t, h, address, ""), map[string]string{"branchId": "karlstad", "name": "Welcome Person", "language": "sv"}); got.Code != 204 {
		t.Fatal(got.Code)
	}
	if sender.decisionLogin.URL != "" {
		t.Fatal("credential issued before approval")
	}
	if status := decide(t, h, "/auth/admin/requests/"+address+"/approve", address, []string{authz.BranchAdmin("karlstad")}, true); status != 204 {
		t.Fatal(status)
	}
	addressURL, err := url.Parse(sender.decisionLogin.URL)
	if err != nil {
		t.Fatal(err)
	}
	fragment, _ := url.ParseQuery(addressURL.Fragment)
	if addressURL.Path != "/welcome" || addressURL.RawQuery != "" || fragment.Get("language") != "sv" || sender.decisionLogin.ValidFor != store.WelcomeLinkTTL {
		t.Fatal("incorrect welcome URL or lifetime")
	}
	secret := fragment.Get("token")
	if secret == "" {
		t.Fatal("missing credential")
	}
	u, _ := h.users.FindByLinkedIdentity(emailProviderName, address)
	return h, sender, secret, u
}

func useWelcome(h *Handler, secret string, cookies ...*http.Cookie) *httptest.ResponseRecorder {
	body, _ := json.Marshal(map[string]string{"token": secret})
	r := httptest.NewRequest(http.MethodPost, "/auth/welcome/consume", strings.NewReader(string(body)))
	for _, cookie := range cookies {
		r.AddCookie(cookie)
	}
	w := httptest.NewRecorder()
	h.welcomeConsume(w, r)
	return w
}

func TestWelcome_ApprovedEmailAccountGetsOneOrdinarySession(t *testing.T) {
	h, _, secret, user := approvedWelcome(t)
	// An email scanner navigating to the app does not consume any credential.
	mux := http.NewServeMux()
	h.Register(mux)
	for _, method := range []string{http.MethodGet, http.MethodHead} {
		w := httptest.NewRecorder()
		mux.ServeHTTP(w, httptest.NewRequest(method, "/auth/welcome/consume", nil))
		if w.Code != 405 {
			t.Fatalf("safe method = %d", w.Code)
		}
		if len(w.Result().Cookies()) != 0 {
			t.Fatal("safe request issued cookies")
		}
	}
	w := useWelcome(h, secret)
	if w.Code != 204 {
		t.Fatalf("consume = %d %s", w.Code, w.Body.String())
	}
	var access, refresh *http.Cookie
	for _, cookie := range w.Result().Cookies() {
		if cookie.Name == accessCookieName {
			access = cookie
		}
		if cookie.Name == refreshCookieName {
			refresh = cookie
		}
	}
	if access == nil || refresh == nil || !access.HttpOnly || !access.Secure || !refresh.HttpOnly || refresh.MaxAge != int(store.RefreshTokenTTL.Seconds()) {
		t.Fatal("normal persistent session missing")
	}
	claims, err := h.tokens.Verify(access.Value)
	if err != nil || claims.Subject != user.ID || claims.Branch != "karlstad" {
		t.Fatal("wrong account or branch")
	}
	if got := useWelcome(h, secret); got.Code != 400 {
		t.Fatal("credential reused")
	}
	// A welcome credential is never a refresh token or access token.
	if _, err := h.tokens.Verify(secret); err == nil {
		t.Fatal("welcome secret accepted as access token")
	}
	if found, _ := h.refreshTokens.Find(secret); found != nil {
		t.Fatal("welcome secret accepted as refresh token")
	}
	updated, _ := h.users.FindByID(user.ID)
	if updated.LastLoginAt == "" {
		t.Fatal("login not recorded")
	}
}

func TestWelcome_ExpiredDeletedOrChangedIdentityCannotSignIn(t *testing.T) {
	for _, kind := range []string{"expired", "deleted", "changed-email", "unlinked", "missing-branch"} {
		t.Run(kind, func(t *testing.T) {
			h, _, secret, user := approvedWelcome(t)
			switch kind {
			case "expired":
				var link *store.WelcomeLink
				secret, link, _ = store.NewWelcomeLink(user.ID, user.Email)
				link.ExpiresAt = time.Now().Add(-time.Minute).Format(time.RFC3339)
				_ = h.welcomeLinks.Create(link)
			case "deleted":
				_ = h.users.Delete(user.ID)
			case "changed-email":
				user.Email = "another@example.org"
				_ = h.users.Save(user)
			case "unlinked":
				delete(user.LinkedIdentities, emailProviderName)
				_ = h.users.Save(user)
			case "missing-branch":
				user.BranchID = "missing"
				_ = h.users.Save(user)
			}
			w := useWelcome(h, secret)
			if w.Code != 400 || len(w.Result().Cookies()) != 0 {
				t.Fatal("unusable credential issued a session")
			}
		})
	}
}

func TestWelcome_ExistingSessionIsNotReplacedAndLinkIsNotSpent(t *testing.T) {
	h, _, secret, _ := approvedWelcome(t)
	signed, err := h.tokens.Issue(token.Identity{Subject: "another-user", Email: "other@example.org"})
	if err != nil {
		t.Fatal(err)
	}
	w := useWelcome(h, secret, &http.Cookie{Name: accessCookieName, Value: signed})
	if w.Code != 409 || len(w.Result().Cookies()) != 0 {
		t.Fatal("existing session overwritten")
	}
	if got := useWelcome(h, secret); got.Code != 204 {
		t.Fatal("credential consumed by existing session check")
	}
}

func TestWelcome_RoutesRejectCrossOriginAndShareLimits(t *testing.T) {
	h, _, secret, _ := approvedWelcome(t)
	mux := http.NewServeMux()
	h.Register(mux)
	body, _ := json.Marshal(map[string]string{"token": secret})
	r := httptest.NewRequest(http.MethodPost, "/auth/welcome/consume", strings.NewReader(string(body)))
	r.Header.Set("Origin", "https://other.invalid")
	w := httptest.NewRecorder()
	mux.ServeHTTP(w, r)
	if w.Code != 403 {
		t.Fatal("cross-origin request accepted")
	}
	h.welcomeLimiter = ratelimit.NewGlobal(0, 1)
	// The registered middleware holds the initial limiter; register again for
	// this deliberately tiny budget. No production settings are changed.
	mux = http.NewServeMux()
	h.Register(mux)
	for i := 0; i < 2; i++ {
		w = httptest.NewRecorder()
		mux.ServeHTTP(w, httptest.NewRequest(http.MethodPost, "/auth/welcome/consume", strings.NewReader(`{"token":"bad"}`)))
		want := 400
		if i == 1 {
			want = 429
		}
		if w.Code != want {
			t.Fatalf("global budget: %d want %d", w.Code, want)
		}
	}
	h.limiter = ratelimit.New(0, 1)
	mux = http.NewServeMux()
	h.Register(mux)
	w = httptest.NewRecorder()
	mux.ServeHTTP(w, httptest.NewRequest(http.MethodGet, "/healthz", nil))
	w = httptest.NewRecorder()
	mux.ServeHTTP(w, httptest.NewRequest(http.MethodPost, "/auth/welcome/consume", strings.NewReader(string(body))))
	if w.Code != 429 {
		t.Fatal("new route bypasses shared per-IP limit")
	}
	if got := useWelcome(h, secret); got.Code != 204 {
		t.Fatal("rejected requests consumed the link")
	}
}

func TestWelcome_DeniedAndOIDCApplicantsGetNoCredential(t *testing.T) {
	for _, provider := range []string{"email", "google", "microsoft"} {
		t.Run(provider, func(t *testing.T) {
			sender := &fakeSender{}
			h := newTestHandler(t, sender)
			seedOrganization(t, h)
			request := &store.JoinRequest{Email: "person@example.org", Provider: provider, Sub: "identity", BranchID: "karlstad", Language: "sv"}
			if provider == "email" {
				h.mailDecision(request, false)
			} else {
				h.mailDecision(request, true)
			}
			if sender.decisionLogin.URL != "" {
				t.Fatal("unexpected welcome credential")
			}
		})
	}
}

func TestWelcome_HTTPApprovalThenFirstLoginInAnotherBrowser(t *testing.T) {
	sender := &fakeSender{}
	h := newTestHandler(t, sender)
	seedOrganization(t, h)
	server := httptest.NewUnstartedServer(nil)
	h.frontendURL = "https://" + server.Listener.Addr().String()
	mux := http.NewServeMux()
	h.Register(mux)
	server.Config.Handler = mux
	server.StartTLS()
	defer server.Close()
	newBrowser := func() *http.Client {
		client := server.Client()
		copy := *client
		copy.Jar, _ = cookiejar.New(nil)
		return &copy
	}
	call := func(client *http.Client, method, path string, body any) (int, []byte) {
		t.Helper()
		data, _ := json.Marshal(body)
		r, _ := http.NewRequest(method, server.URL+path, bytes.NewReader(data))
		r.Header.Set("Origin", server.URL)
		r.Header.Set("Content-Type", "application/json")
		response, err := client.Do(r)
		if err != nil {
			t.Fatal(err)
		}
		defer response.Body.Close()
		payload, _ := io.ReadAll(response.Body)
		return response.StatusCode, payload
	}
	applicant := newBrowser()
	address := "http-welcome@example.org"
	if status, _ := call(applicant, "POST", "/auth/email/start", map[string]string{"email": address, "language": "sv"}); status != 200 {
		t.Fatal(status)
	}
	if status, _ := call(applicant, "POST", "/auth/email/verify", map[string]string{"email": address, "code": sender.code, "name": ""}); status != 200 {
		t.Fatal(status)
	}
	if status, _ := call(applicant, "POST", "/auth/join/request", map[string]string{"branchId": "karlstad", "name": "HTTP Person", "language": "sv"}); status != 204 {
		t.Fatal(status)
	}
	if status, _ := call(applicant, "GET", "/auth/me", nil); status != 401 {
		t.Fatal("applicant got access before admission")
	}
	admin := newBrowser()
	adminToken, _ := h.tokens.Issue(token.Identity{Subject: "admin", Email: "admin@example.org", Roles: []string{authz.BranchAdmin("karlstad")}})
	origin, _ := url.Parse(server.URL)
	admin.Jar.SetCookies(origin, []*http.Cookie{{Name: accessCookieName, Value: adminToken, Path: "/", Secure: true}})
	if status, _ := call(admin, "POST", "/auth/admin/requests/"+address+"/approve", nil); status != 204 {
		t.Fatal(status)
	}
	link, err := url.Parse(sender.decisionLogin.URL)
	if err != nil || link.Host != origin.Host {
		t.Fatal("welcome link points at wrong environment")
	}
	fragment, _ := url.ParseQuery(link.Fragment)
	scanner := newBrowser()
	if status, data := call(scanner, "POST", "/auth/welcome/context", map[string]string{"token": fragment.Get("token")}); status != 200 || !bytes.Contains(data, []byte(address)) {
		t.Fatal("scanner could not read non-consuming confirmation")
	}
	if status, _ := call(scanner, "GET", "/auth/welcome/consume", nil); status != 405 {
		t.Fatal("scanner request unexpectedly accepted")
	}
	otherDevice := newBrowser()
	if status, _ := call(otherDevice, "POST", "/auth/welcome/consume", map[string]string{"token": fragment.Get("token")}); status != 204 {
		t.Fatalf("first login: %d", status)
	}
	if status, data := call(otherDevice, "GET", "/auth/me", nil); status != 200 || !bytes.Contains(data, []byte(address)) {
		t.Fatal("normal session not established")
	}
	if status, _ := call(otherDevice, "POST", "/auth/refresh", nil); status != 204 {
		t.Fatal("welcome login cannot refresh normally")
	}
	if status, _ := call(newBrowser(), "POST", "/auth/welcome/consume", map[string]string{"token": fragment.Get("token")}); status != 400 {
		t.Fatal("welcome link reused on another device")
	}
}

func TestWelcome_LogoutDeletionAndAdminLogoutRevokeUnusedLinks(t *testing.T) {
	for _, kind := range []string{"logout", "delete", "admin"} {
		t.Run(kind, func(t *testing.T) {
			h, _, secret, user := approvedWelcome(t)
			identity := token.Identity{Subject: user.ID, Email: user.Email}
			if kind == "admin" {
				identity = token.Identity{Subject: "admin", Email: "admin@example.org", Roles: []string{authz.BranchAdmin("karlstad")}}
			}
			signed, _ := h.tokens.Issue(identity)
			r := httptest.NewRequest(http.MethodPost, "/test", nil)
			r.AddCookie(&http.Cookie{Name: accessCookieName, Value: signed})
			w := httptest.NewRecorder()
			switch kind {
			case "logout":
				h.logout(w, r)
			case "delete":
				h.deleteAccount(w, r)
			case "admin":
				r.SetPathValue("id", user.ID)
				h.adminLogoutUser(w, r)
			}
			if w.Code != 204 {
				t.Fatalf("%s: %d %s", kind, w.Code, w.Body.String())
			}
			if got := useWelcome(h, secret); got.Code != 400 {
				t.Fatal("revoked link accepted")
			}
		})
	}
}
