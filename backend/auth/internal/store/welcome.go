package store

import (
	"crypto/rand"
	"crypto/sha256"
	"encoding/base64"
	"fmt"
	"time"
)

const WelcomeLinkTTL = 24 * time.Hour

// WelcomeLink is a first-login credential issued only after admission. The raw
// secret is sent in the email's URL fragment; storage contains only its hash.
// This store is deliberately separate from refresh tokens and join tickets.
type WelcomeLink struct {
	ID        string `json:"id"`
	UserID    string `json:"userId"`
	Email     string `json:"email"`
	ExpiresAt string `json:"expiresAt"`
	TTL       int32  `json:"ttl"`
}

type WelcomeLinkStore interface {
	Create(link *WelcomeLink) error
	// Find reads the confirmation identity without spending the credential.
	Find(secret string) (*WelcomeLink, error)
	// Consume must atomically claim the credential, including across instances.
	// Missing, expired and already claimed credentials all return nil, nil.
	Consume(secret string) (*WelcomeLink, error)
	DeleteByUserID(userID string) error
}

func NewWelcomeLink(userID, email string) (string, *WelcomeLink, error) {
	b := make([]byte, 32)
	if _, err := rand.Read(b); err != nil {
		return "", nil, fmt.Errorf("welcome link randomness: %w", err)
	}
	secret := base64.RawURLEncoding.EncodeToString(b)
	key, _ := welcomeKey(secret)
	return secret, &WelcomeLink{
		ID: key, UserID: userID, Email: NormalizeEmail(email),
		ExpiresAt: time.Now().UTC().Add(WelcomeLinkTTL).Format(time.RFC3339),
		TTL:       int32(WelcomeLinkTTL.Seconds()),
	}, nil
}

func welcomeKey(secret string) (string, bool) {
	if len(secret) != 43 {
		return "", false
	}
	b, err := base64.RawURLEncoding.DecodeString(secret)
	if err != nil || len(b) != 32 || base64.RawURLEncoding.EncodeToString(b) != secret {
		return "", false
	}
	h := sha256.Sum256([]byte(secret))
	return base64.RawURLEncoding.EncodeToString(h[:]), true
}

func (l *WelcomeLink) valid(key string) bool {
	expires, err := time.Parse(time.RFC3339, l.ExpiresAt)
	return err == nil && time.Now().Before(expires) && l.ID == key && l.UserID != "" && l.Email != ""
}
