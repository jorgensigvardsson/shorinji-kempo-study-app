package email

import (
	_ "embed"
	"fmt"
	"os"
	"path/filepath"
	"strings"
	"time"
)

//go:embed preview.html
var previewIndex string

// WritePreviews renders local examples with the same templates as outgoing mail.
// It uses only invented data and never constructs a sender or contacts a service.
func WritePreviews(directory, frontendURL string) error {
	if directory == "" || frontendURL == "" {
		return fmt.Errorf("mail preview: output directory and frontend URL are required")
	}
	if err := os.MkdirAll(directory, 0755); err != nil {
		return fmt.Errorf("mail preview: create output directory: %w", err)
	}
	for _, lang := range []string{"sv", "en", "ja", "tr", "es", "fr", "fi"} {
		letters := []struct {
			name   string
			render func() (message, error)
		}{
			{"verification", func() (message, error) { return render("123456", lang, 10*time.Minute) }},
			{"received", func() (message, error) { return renderJoinReceived("Exempelklubben", lang) }},
			{"welcome", func() (message, error) {
				return renderJoinDecision("Exempelklubben", lang, true, frontendURL)
			}},
			{"welcome-link", func() (message, error) {
				return renderJoinDecision("Exempelklubben", lang, true, frontendURL, WelcomeLogin{
					URL:      strings.TrimRight(frontendURL, "/") + "/welcome#token=" + strings.Repeat("A", 43) + "&language=" + lang,
					ValidFor: 24 * time.Hour,
				})
			}},
			{"invitation", func() (message, error) { return renderAccountCreated("Exempelklubben", lang, frontendURL) }},
			{"declined", func() (message, error) {
				return renderJoinDecision("Exempelklubben", lang, false, frontendURL)
			}},
		}
		for _, letter := range letters {
			msg, err := letter.render()
			if err != nil {
				return fmt.Errorf("mail preview: render %s/%s: %w", letter.name, lang, err)
			}
			for extension, content := range map[string]string{"html": msg.html, "txt": msg.plain} {
				name := letter.name + "." + lang + "." + extension
				if err := os.WriteFile(filepath.Join(directory, name), []byte(content), 0600); err != nil {
					return fmt.Errorf("mail preview: write %s: %w", name, err)
				}
			}
		}
	}
	if err := os.WriteFile(filepath.Join(directory, "index.html"), []byte(previewIndex), 0600); err != nil {
		return fmt.Errorf("mail preview: write overview: %w", err)
	}
	return nil
}
