package email

import (
	"os"
	"path/filepath"
	"strings"
	"testing"
)

func TestWritePreviews_CreatesTheViewerAndLocalizedExamples(t *testing.T) {
	directory := filepath.Join(t.TempDir(), "mail-preview.local")
	const frontendURL = "https://preview.example.test"
	if err := WritePreviews(directory, frontendURL); err != nil {
		t.Fatal(err)
	}
	for _, lang := range []string{"sv", "en", "ja", "tr", "es", "fr", "fi"} {
		for _, kind := range []string{"verification", "received", "welcome", "welcome-link", "invitation", "declined"} {
			for _, extension := range []string{"html", "txt"} {
				name := kind + "." + lang + "." + extension
				content, err := os.ReadFile(filepath.Join(directory, name))
				if err != nil {
					t.Fatal(err)
				}
				if len(content) == 0 || strings.Contains(string(content), "%!") {
					t.Errorf("invalid preview: %s", name)
				}
				if (kind == "welcome" || kind == "invitation") && !strings.Contains(string(content), frontendURL) {
					t.Errorf("%s is missing the selected app address", name)
				}
			}
		}
	}
	if _, err := os.Stat(filepath.Join(directory, "index.html")); err != nil {
		t.Fatal(err)
	}
	// An edit to the templates should replace the existing examples on the next run.
	if err := WritePreviews(directory, "https://another-preview.example.test"); err != nil {
		t.Fatal(err)
	}
	content, err := os.ReadFile(filepath.Join(directory, "welcome.sv.html"))
	if err != nil {
		t.Fatal(err)
	}
	if strings.Contains(string(content), frontendURL) || !strings.Contains(string(content), "https://another-preview.example.test") {
		t.Error("regeneration left an old app link in the preview")
	}
}
