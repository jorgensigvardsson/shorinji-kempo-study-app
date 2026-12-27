package store

import (
	"encoding/json"
	"os"
	"path/filepath"
	"strings"
	"sync"
	"sync/atomic"
	"testing"
	"time"
)

func TestWelcomeFile_PersistsHashAndSurvivesRestart(t *testing.T) {
	dir := t.TempDir()
	secret, link, err := NewWelcomeLink("user-1", "Person@Example.org")
	if err != nil {
		t.Fatal(err)
	}
	if link.Email != "person@example.org" {
		t.Fatal("email not normalized")
	}
	expires, _ := time.Parse(time.RFC3339, link.ExpiresAt)
	if time.Until(expires) < WelcomeLinkTTL-time.Minute || time.Until(expires) > WelcomeLinkTTL {
		t.Fatal("wrong lifetime")
	}
	first := NewFileWelcomeLinkStore(dir)
	if err := first.Create(link); err != nil {
		t.Fatal(err)
	}
	data, err := os.ReadFile(filepath.Join(dir, "welcome-links", link.ID+".json"))
	if err != nil {
		t.Fatal(err)
	}
	if strings.Contains(string(data), secret) {
		t.Fatal("raw credential persisted")
	}
	if err := first.Create(link); err == nil {
		t.Fatal("duplicate credential overwritten")
	}
	second := NewFileWelcomeLinkStore(dir)
	for i := 0; i < 2; i++ {
		if found, err := second.Find(secret); err != nil || found == nil || found.Email != "person@example.org" {
			t.Fatal("non-consuming confirmation failed")
		}
	}
	consumed, err := second.Consume(secret)
	if err != nil || consumed == nil || consumed.UserID != "user-1" {
		t.Fatalf("consume: %v, %v", consumed, err)
	}
	if again, err := first.Consume(secret); err != nil || again != nil {
		t.Fatal("credential reused")
	}
}

func TestWelcomeFile_ConcurrentConsumptionAcrossInstances(t *testing.T) {
	dir := t.TempDir()
	first, second := NewFileWelcomeLinkStore(dir), NewFileWelcomeLinkStore(dir)
	secret, link, _ := NewWelcomeLink("user-1", "person@example.org")
	if err := first.Create(link); err != nil {
		t.Fatal(err)
	}
	var successes atomic.Int32
	var workers sync.WaitGroup
	for i := 0; i < 20; i++ {
		workers.Add(1)
		go func(i int) {
			defer workers.Done()
			s := first
			if i%2 == 0 {
				s = second
			}
			found, err := s.Consume(secret)
			if err != nil {
				t.Errorf("consume: %v", err)
			}
			if found != nil {
				successes.Add(1)
			}
		}(i)
	}
	workers.Wait()
	if successes.Load() != 1 {
		t.Fatalf("successful consumes = %d", successes.Load())
	}
}

func TestWelcomeFile_ExpiredMalformedAndRevoked(t *testing.T) {
	dir := t.TempDir()
	s := NewFileWelcomeLinkStore(dir)
	secret, link, _ := NewWelcomeLink("user-1", "person@example.org")
	link.ExpiresAt = time.Now().Add(-time.Hour).Format(time.RFC3339)
	if err := s.Create(link); err != nil {
		t.Fatal(err)
	}
	if got, err := s.Consume(secret); err != nil || got != nil {
		t.Fatal("expired credential accepted")
	}
	for _, value := range []string{"", "../outside", strings.Repeat("a", 10000), strings.Repeat("/", 43)} {
		if got, err := s.Consume(value); err != nil || got != nil {
			t.Fatal("malformed credential accepted")
		}
	}
	secret, link, _ = NewWelcomeLink("user-1", "person@example.org")
	_ = s.Create(link)
	other, otherLink, _ := NewWelcomeLink("user-2", "other@example.org")
	_ = s.Create(otherLink)
	if err := s.DeleteByUserID("user-1"); err != nil {
		t.Fatal(err)
	}
	if got, _ := s.Consume(secret); got != nil {
		t.Fatal("revoked credential accepted")
	}
	if got, _ := s.Consume(other); got == nil {
		t.Fatal("other user's credential removed")
	}
	// An expired credential is removed at startup even if it is never opened.
	secret, link, _ = NewWelcomeLink("user-1", "person@example.org")
	link.ExpiresAt = time.Now().Add(-time.Hour).Format(time.RFC3339)
	data, _ := json.Marshal(link)
	path := filepath.Join(dir, "welcome-links", link.ID+".json")
	_ = os.WriteFile(path, data, 0600)
	_ = NewFileWelcomeLinkStore(dir)
	if _, err := os.Stat(path); !os.IsNotExist(err) {
		t.Fatal("expired record survived cleanup")
	}
}
