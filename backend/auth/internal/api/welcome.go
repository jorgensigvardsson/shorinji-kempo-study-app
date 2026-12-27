package api

import (
	"encoding/json"
	"log"
	"net/http"
	"net/url"
	"strings"
	"time"

	"github.com/jorgensigvardsson/shorinji-kempo-study-app/backend/auth/internal/email"
	"github.com/jorgensigvardsson/shorinji-kempo-study-app/backend/auth/internal/store"
)

// welcomeLogin is called only after approval has persisted the account. Failure
// falls back to the existing sign-in link; an email outage never undoes admission.
func (h *Handler) welcomeLogin(request *store.JoinRequest) email.WelcomeLogin {
	if request.Provider != emailProviderName || h.welcomeLinks == nil {
		return email.WelcomeLogin{}
	}
	user, err := h.users.FindByLinkedIdentity(emailProviderName, request.Sub)
	if err != nil || user == nil || user.BranchID != request.BranchID {
		return email.WelcomeLogin{}
	}
	secret, link, err := store.NewWelcomeLink(user.ID, request.Email)
	if err != nil {
		log.Printf("welcome: generate credential: %v", err)
		return email.WelcomeLogin{}
	}
	if err := h.welcomeLinks.Create(link); err != nil {
		log.Printf("welcome: store credential: %v", err)
		return email.WelcomeLogin{}
	}
	address, err := url.Parse(h.frontendURL)
	if err != nil {
		return email.WelcomeLogin{}
	}
	address.Path = strings.TrimRight(address.Path, "/") + "/welcome"
	address.RawQuery = ""
	// Fragments never go to the server or its access logs. The app removes this
	// fragment before mounting or starting telemetry; consumption needs a click.
	address.Fragment = url.Values{"token": {secret}, "language": {normalizeLang(request.Language)}}.Encode()
	return email.WelcomeLogin{URL: address.String(), ValidFor: store.WelcomeLinkTTL}
}

func (h *Handler) welcomeConsume(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Referrer-Policy", "no-referrer")
	// Never silently replace an already authenticated person's session. This
	// check also leaves the welcome credential unused on a shared browser.
	if cookie, err := r.Cookie(accessCookieName); err == nil {
		if _, err := h.tokens.Verify(cookie.Value); err == nil {
			writeJSONStatus(w, http.StatusConflict, map[string]string{"error": "already_signed_in"})
			return
		}
	}
	var body struct {
		Token string `json:"token"`
	}
	if err := json.NewDecoder(http.MaxBytesReader(w, r.Body, 1024)).Decode(&body); err != nil {
		writeJSONStatus(w, http.StatusBadRequest, map[string]string{"error": "invalid_link"})
		return
	}
	if h.welcomeLinks == nil {
		http.Error(w, "unavailable", http.StatusServiceUnavailable)
		return
	}
	link, err := h.welcomeLinks.Consume(body.Token)
	if err != nil {
		log.Printf("welcome: consume credential: %v", err)
		http.Error(w, "unavailable", http.StatusServiceUnavailable)
		return
	}
	if link == nil {
		writeJSONStatus(w, http.StatusBadRequest, map[string]string{"error": "invalid_link"})
		return
	}
	// The account must still exist, belong to a real branch and still own the
	// email identity that was approved. This endpoint never creates or links users.
	user, err := h.welcomeUser(link)
	if err != nil {
		http.Error(w, "unavailable", http.StatusServiceUnavailable)
		return
	}
	if user == nil {
		writeJSONStatus(w, http.StatusBadRequest, map[string]string{"error": "invalid_link"})
		return
	}
	user.LastLoginAt = time.Now().UTC().Format(time.RFC3339)
	if err := h.users.Save(user); err != nil {
		http.Error(w, "unavailable", http.StatusServiceUnavailable)
		return
	}
	if err := h.issueSession(w, user); err != nil {
		log.Printf("welcome: issue session: %v", err)
		http.Error(w, "unavailable", http.StatusServiceUnavailable)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

// Read-only, so scanners can render the page without spending its credential.
// The confirmation email comes from the stored record, never from URL metadata.
func (h *Handler) welcomeContext(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Referrer-Policy", "no-referrer")
	var body struct {
		Token string `json:"token"`
	}
	if err := json.NewDecoder(http.MaxBytesReader(w, r.Body, 1024)).Decode(&body); err != nil {
		writeJSONStatus(w, http.StatusBadRequest, map[string]string{"error": "invalid_link"})
		return
	}
	if h.welcomeLinks == nil {
		http.Error(w, "unavailable", http.StatusServiceUnavailable)
		return
	}
	link, err := h.welcomeLinks.Find(body.Token)
	if err != nil {
		log.Printf("welcome: read confirmation: %v", err)
		http.Error(w, "unavailable", http.StatusServiceUnavailable)
		return
	}
	if link == nil {
		writeJSONStatus(w, http.StatusBadRequest, map[string]string{"error": "invalid_link"})
		return
	}
	user, err := h.welcomeUser(link)
	if err != nil {
		http.Error(w, "unavailable", http.StatusServiceUnavailable)
		return
	}
	if user == nil {
		writeJSONStatus(w, http.StatusBadRequest, map[string]string{"error": "invalid_link"})
		return
	}
	writeJSON(w, map[string]string{"email": link.Email})
}

// Both the non-consuming confirmation and final sign-in use this same current
// identity check. Organizational administration still goes through authz.Covers.
func (h *Handler) welcomeUser(link *store.WelcomeLink) (*store.User, error) {
	user, err := h.users.FindByID(link.UserID)
	if err != nil {
		return nil, err
	}
	if user == nil || store.NormalizeEmail(user.Email) != link.Email || user.LinkedIdentities[emailProviderName].Sub != link.Email {
		return nil, nil
	}
	if _, ok := h.orgs.Branch(user.BranchID); !ok {
		return nil, nil
	}
	return user, nil
}
