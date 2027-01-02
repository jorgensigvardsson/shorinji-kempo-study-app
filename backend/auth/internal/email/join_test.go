package email

import (
	"html"
	"strings"
	"testing"
	"time"
)

func TestWelcomeLinkLetter_UsesTheCredentialURLAndActualLifetime(t *testing.T) {
	for lang, lifetime := range map[string]string{"sv": "4 timmar", "en": "4 hours", "tr": "4 saat", "ja": "4時間", "es": "4 horas", "fr": "4 heures", "fi": "4 tuntia"} {
		t.Run(lang, func(t *testing.T) {
			const app = "https://staging.example.test"
			link := app + "/welcome#token=example&language=" + lang
			msg, err := renderJoinDecision("Karlstad", lang, true, app, WelcomeLogin{URL: link, ValidFor: 4 * time.Hour})
			if err != nil {
				t.Fatal(err)
			}
			if !strings.Contains(msg.plain, link) || !strings.Contains(msg.html, "/welcome#token=example") {
				t.Fatal("personal welcome link missing")
			}
			if !strings.Contains(msg.plain, lifetime) || !strings.Contains(msg.html, lifetime) {
				t.Fatal("mail lifetime differs from credential lifetime")
			}
			ordinary, err := renderJoinDecision("Karlstad", lang, true, app)
			if err != nil || strings.Contains(ordinary.plain, "/welcome#") || strings.Contains(ordinary.plain, lifetime) {
				t.Fatal("ordinary welcome changed")
			}
		})
	}
}

func TestJoinLetters_OmitTheBranchInEveryLanguage(t *testing.T) {
	for lang := range joinTemplates {
		t.Run(lang, func(t *testing.T) {
			const branch = "BranchNotForDisplay"
			received, err := renderJoinReceived(branch, lang)
			if err != nil {
				t.Fatal(err)
			}
			welcome, err := renderJoinDecision(branch, lang, true, "https://staging.example.test")
			if err != nil {
				t.Fatal(err)
			}
			declined, err := renderJoinDecision(branch, lang, false, "https://staging.example.test")
			if err != nil {
				t.Fatal(err)
			}
			for _, msg := range []message{received, welcome, declined} {
				for _, output := range []string{msg.subject, msg.plain, msg.html} {
					if strings.Contains(output, branch) || strings.Contains(output, "%!") {
						t.Errorf("letter contains branch details or a formatting error: %s", output)
					}
				}
				if strings.Contains(msg.plain, "\n\n\n") {
					t.Error("letter contains an empty paragraph")
				}
			}
		})
	}
}

func TestWelcomeLetter_LinksToTheConfiguredEnvironment(t *testing.T) {
	for lang := range joinTemplates {
		for _, frontendURL := range []string{"https://staging.example.test", "https://localhost:5173"} {
			t.Run(lang+"/"+frontendURL, func(t *testing.T) {
				msg, err := renderJoinDecision("Karlstad", lang, true, frontendURL)
				if err != nil {
					t.Fatal(err)
				}
				if !strings.Contains(msg.html, `href="`+frontendURL+`"`) {
					t.Error("HTML welcome is missing the configured app link")
				}
				if !strings.Contains(msg.plain, frontendURL) {
					t.Error("plain-text welcome is missing the configured app link")
				}
				closing := strings.Split(lookupJoin(lang).approvedClosing, "\n\n")[0]
				if !strings.Contains(msg.plain, lookupJoin(lang).approvedClosing) ||
					strings.Index(msg.html, html.EscapeString(closing)) <= strings.Index(msg.html, `href="`+frontendURL+`"`) {
					t.Error("the closing is missing or appears before the action link")
				}
			})
		}
	}
}

func TestApplicantLetter_PreservesParagraphsAndEscapesText(t *testing.T) {
	const body = "Gasshō!\n\nA <b>technique</b>.\nA second line."
	msg, err := renderApplicantMessage("en", "Hello", "Welcome", body)
	if err != nil {
		t.Fatal(err)
	}
	if !strings.Contains(msg.plain, body) {
		t.Error("plain-text paragraph breaks changed")
	}
	if strings.Contains(msg.html, "<b>") || !strings.Contains(msg.html, "&lt;b&gt;technique&lt;/b&gt;") {
		t.Error("HTML did not escape the message text")
	}
	if !strings.Contains(msg.html, "Gasshō!</p>") || !strings.Contains(msg.html, "<br>A second line.") {
		t.Error("HTML lost a paragraph or line break")
	}
}
