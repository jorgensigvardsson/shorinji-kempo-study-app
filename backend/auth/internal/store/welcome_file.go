package store

import (
	"encoding/json"
	"errors"
	"os"
	"path/filepath"
	"time"
)

type FileWelcomeLinkStore struct{ directory string }

func NewFileWelcomeLinkStore(baseDir string) *FileWelcomeLinkStore {
	s := &FileWelcomeLinkStore{directory: filepath.Join(baseDir, "welcome-links")}
	s.prune()
	return s
}

func (s *FileWelcomeLinkStore) Create(link *WelcomeLink) error {
	if err := os.MkdirAll(s.directory, 0700); err != nil {
		return err
	}
	s.prune()
	data, err := json.Marshal(link)
	if err != nil {
		return err
	}
	// Only generated, canonical hashes may become filenames.
	if _, ok := welcomeKey(link.ID); !ok {
		return errors.New("invalid welcome link storage key")
	}
	path := filepath.Join(s.directory, link.ID+".json")
	f, err := os.OpenFile(path, os.O_WRONLY|os.O_CREATE|os.O_EXCL, 0600)
	if err != nil {
		return err
	}
	_, writeErr := f.Write(data)
	closeErr := f.Close()
	if writeErr != nil || closeErr != nil {
		_ = os.Remove(path)
		return errors.Join(writeErr, closeErr)
	}
	return nil
}

func (s *FileWelcomeLinkStore) Consume(secret string) (*WelcomeLink, error) {
	key, ok := welcomeKey(secret)
	if !ok {
		return nil, nil
	}
	path := filepath.Join(s.directory, key+".json")
	data, err := os.ReadFile(path)
	if errors.Is(err, os.ErrNotExist) {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	var link WelcomeLink
	if err := json.Unmarshal(data, &link); err != nil {
		return nil, err
	}
	if !link.valid(key) {
		_ = os.Remove(path)
		return nil, nil
	}
	// Rename claims the file atomically even if two store instances have read
	// it. Only one can move the original; a crash after claiming fails closed.
	claimed := path + ".consuming"
	if err := os.Rename(path, claimed); errors.Is(err, os.ErrNotExist) {
		return nil, nil
	} else if err != nil {
		return nil, err
	}
	defer os.Remove(claimed)
	return &link, nil
}

func (s *FileWelcomeLinkStore) Find(secret string) (*WelcomeLink, error) {
	key, ok := welcomeKey(secret)
	if !ok {
		return nil, nil
	}
	data, err := os.ReadFile(filepath.Join(s.directory, key+".json"))
	if errors.Is(err, os.ErrNotExist) {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	var link WelcomeLink
	if err := json.Unmarshal(data, &link); err != nil {
		return nil, err
	}
	if !link.valid(key) {
		return nil, nil
	}
	return &link, nil
}

func (s *FileWelcomeLinkStore) DeleteByUserID(userID string) error {
	paths, err := filepath.Glob(filepath.Join(s.directory, "*.json"))
	if err != nil {
		return err
	}
	for _, path := range paths {
		data, err := os.ReadFile(path)
		if errors.Is(err, os.ErrNotExist) {
			continue
		}
		if err != nil {
			return err
		}
		var link WelcomeLink
		if err := json.Unmarshal(data, &link); err != nil {
			return err
		}
		if link.UserID == userID {
			if err := os.Remove(path); err != nil && !errors.Is(err, os.ErrNotExist) {
				return err
			}
		}
	}
	return nil
}

func (s *FileWelcomeLinkStore) prune() {
	paths, _ := filepath.Glob(filepath.Join(s.directory, "*.json*"))
	for _, path := range paths {
		data, err := os.ReadFile(path)
		if err != nil {
			continue
		}
		var link WelcomeLink
		if json.Unmarshal(data, &link) != nil {
			continue
		}
		expires, err := time.Parse(time.RFC3339, link.ExpiresAt)
		if err == nil && !time.Now().Before(expires) {
			_ = os.Remove(path)
		}
	}
}
