package email

import (
	"strings"
	"testing"
	"time"
)

// The lifetime in the copy is the one the auth service passes in, not a number
// this package keeps: a changed TTL has to reach the reader in every language,
// in both the plain-text and the HTML rendering.
func TestRender_StatesTheGivenValidity(t *testing.T) {
	for _, tc := range []struct {
		name     string
		lang     string
		validFor time.Duration
		want     string
	}{
		{"english", "en", 10 * time.Minute, "The code is valid for 10 minutes."},
		{"swedish", "sv", 10 * time.Minute, "Koden gäller i 10 minuter."},
		{"turkish", "tr", 10 * time.Minute, "Kod 10 dakika geçerlidir."},
		{"japanese", "ja", 10 * time.Minute, "コードは10分間有効です。"},
		{"spanish", "es", 10 * time.Minute, "El código es válido durante 10 minutos."},
		{"french", "fr", 10 * time.Minute, "Le code est valable 10 minutes."},
		{"finnish", "fi", 10 * time.Minute, "Koodi on voimassa 10 minuuttia."},
		{"unknown language falls back to English", "xx", 10 * time.Minute, "The code is valid for 10 minutes."},
		{"a TTL other than the current one", "en", 25 * time.Minute, "The code is valid for 25 minutes."},
		{"one minute is worded in the singular", "en", time.Minute, "The code is valid for one minute."},
		{"one minute in Swedish", "sv", time.Minute, "Koden gäller i en minut."},
		// Down, never up: a code with 2½ minutes left is not a three-minute code.
		{"a part-minute is dropped rather than rounded up", "en", 150 * time.Second, "The code is valid for 2 minutes."},
	} {
		t.Run(tc.name, func(t *testing.T) {
			msg, err := render("123456", tc.lang, tc.validFor)
			if err != nil {
				t.Fatalf("render: %v", err)
			}
			if !strings.Contains(msg.plain, tc.want) {
				t.Errorf("plain text does not state %q:\n%s", tc.want, msg.plain)
			}
			if !strings.Contains(msg.html, tc.want) {
				t.Errorf("HTML does not state %q", tc.want)
			}
		})
	}
}

// Under a minute there is no true wording left, so the line goes rather than
// telling the reader the code is valid for zero minutes.
func TestRender_OmitsAnUnstatableValidity(t *testing.T) {
	msg, err := render("123456", "en", 30*time.Second)
	if err != nil {
		t.Fatalf("render: %v", err)
	}
	if strings.Contains(msg.plain, "valid for") || strings.Contains(msg.html, "valid for") {
		t.Errorf("expected no validity line:\n%s", msg.plain)
	}
	// The rest of the message still has to hold together around the gap.
	for _, want := range []string{"Enter the code in the app to confirm your email address and continue.", "123456", "you can ignore this email"} {
		if !strings.Contains(msg.plain, want) {
			t.Errorf("plain text lost %q:\n%s", want, msg.plain)
		}
	}
	if strings.Contains(msg.plain, "\n\n\n") {
		t.Errorf("plain text left a blank paragraph behind:\n%q", msg.plain)
	}
}

// The notice to the deciding admins used to be English for everyone, because the
// server had no way of knowing what they read. Members now carry a language, so
// it is written in theirs.
func TestRenderJoinRequestNotice_Localized(t *testing.T) {
	notice := JoinRequestNotice{
		ApplicantName:      "Hopeful Person",
		ApplicantEmail:     "hopeful@example.org",
		BranchName:         "Karlstad",
		Note:               "Jag tränar på tisdagar",
		PreviouslyDeniedAt: "2026-05-01",
	}

	sv, err := renderJoinRequestNotice(notice, "sv")
	if err != nil {
		t.Fatalf("render sv: %v", err)
	}
	if !strings.Contains(sv.subject, "Ny ansökan") {
		t.Errorf("swedish subject = %q", sv.subject)
	}
	if !strings.Contains(sv.plain, "Med egna ord:") || !strings.Contains(sv.plain, "Jag tränar på tisdagar") {
		t.Errorf("swedish body left out the applicant's own words:\n%s", sv.plain)
	}
	// A re-application is not the same question as a first one, in any language.
	if !strings.Contains(sv.plain, "2026-05-01") {
		t.Errorf("swedish body did not mention the earlier refusal:\n%s", sv.plain)
	}
	// Replying to "somebody wants to join" usually means asking them something.
	if sv.replyTo != "hopeful@example.org" {
		t.Errorf("reply-to = %q", sv.replyTo)
	}

	// A language nobody has written copy for falls back rather than rendering
	// empty, which is what makes an unknown tag safe to store.
	fallback, err := renderJoinRequestNotice(notice, "de")
	if err != nil {
		t.Fatalf("render de: %v", err)
	}
	if !strings.Contains(fallback.subject, "New application") {
		t.Errorf("fallback subject = %q, want the English copy", fallback.subject)
	}
}

// The applicant writes their own name and note, and both land in an admin's mail
// client. Nothing they type may become markup.
func TestRenderJoinRequestNotice_EscapesTheApplicant(t *testing.T) {
	rendered, err := renderJoinRequestNotice(JoinRequestNotice{
		ApplicantName:  "<script>alert(1)</script>",
		ApplicantEmail: "x@example.org",
		BranchName:     "Karlstad",
		Note:           "<img src=x onerror=alert(2)>",
	}, "en")
	if err != nil {
		t.Fatalf("render: %v", err)
	}
	// Escaped, the note still reads "onerror=" — what must not appear is a tag.
	if strings.Contains(rendered.html, "<script>") || strings.Contains(rendered.html, "<img") {
		t.Errorf("applicant input reached the HTML unescaped:\n%s", rendered.html)
	}
}

// A member an admin has moved is told both ends of it — where they were and
// where they are now — in their own language, and every language says so.
func TestRenderMovedByAdmin_NamesBothBranches(t *testing.T) {
	for lang := range transferTemplates {
		msg, err := renderMovedByAdmin("Karlstad", "Göteborg", lang)
		if err != nil {
			t.Fatalf("render %s: %v", lang, err)
		}
		if !strings.Contains(msg.subject, "Göteborg") {
			t.Errorf("%s subject = %q, want the new branch named", lang, msg.subject)
		}
		if !strings.Contains(msg.plain, "Karlstad") || !strings.Contains(msg.plain, "Göteborg") {
			t.Errorf("%s body does not name both branches:\n%s", lang, msg.plain)
		}
		if strings.Contains(msg.plain, "%!") || strings.Contains(msg.subject, "%!") {
			t.Errorf("%s copy has a formatting verb out of step with its arguments:\n%s\n%s", lang, msg.subject, msg.plain)
		}
	}
}

// Somebody admitted before branches existed belonged nowhere, and the message
// says where they are now rather than leaving a hole where the old club was.
func TestRenderMovedByAdmin_WithoutAnOldBranch(t *testing.T) {
	for lang := range transferTemplates {
		msg, err := renderMovedByAdmin("", "Göteborg", lang)
		if err != nil {
			t.Fatalf("render %s: %v", lang, err)
		}
		if !strings.Contains(msg.plain, "Göteborg") {
			t.Errorf("%s body does not name the new branch:\n%s", lang, msg.plain)
		}
		if strings.Contains(msg.plain, "%!") {
			t.Errorf("%s copy has a formatting verb out of step with its arguments:\n%s", lang, msg.plain)
		}
	}
}

// The branches at both ends of an admin's move are told, in every language,
// and the one left behind hears that an administrator did it.
func TestRenderAdminMoveNotices_NameEverybody(t *testing.T) {
	for lang := range transferTemplates {
		arrival, err := renderMemberArrival(ArrivalNotice{
			MemberName: "Ann Ask", MemberEmail: "ann@example.org",
			FromBranchName: "Karlstad", ToBranchName: "Göteborg",
		}, lang)
		if err != nil {
			t.Fatalf("render arrival %s: %v", lang, err)
		}
		for _, want := range []string{"Ann Ask", "ann@example.org", "Karlstad", "Göteborg"} {
			if !strings.Contains(arrival.plain, want) {
				t.Errorf("%s arrival does not mention %q:\n%s", lang, want, arrival.plain)
			}
		}

		notice := DepartureNotice{
			MemberName: "Ann Ask", MemberEmail: "ann@example.org",
			FromBranchName: "Karlstad", ToBranchName: "Göteborg",
		}
		asked, err := renderTransferDeparture(notice, lang)
		if err != nil {
			t.Fatalf("render departure %s: %v", lang, err)
		}
		notice.ByAdmin = true
		moved, err := renderTransferDeparture(notice, lang)
		if err != nil {
			t.Fatalf("render departure %s: %v", lang, err)
		}
		if moved.plain == asked.plain {
			t.Errorf("%s departure reads the same whether or not an admin moved them", lang)
		}

		for _, msg := range []message{arrival, moved} {
			if strings.Contains(msg.plain, "%!") || strings.Contains(msg.subject, "%!") {
				t.Errorf("%s copy has a formatting verb out of step with its arguments:\n%s\n%s", lang, msg.subject, msg.plain)
			}
		}
	}
}

// A club the directory does not have cannot be settled by approving, so the
// notice has to say so in every language rather than ask for a plain yes or no.
func TestRenderJoinRequestNotice_UnknownClub(t *testing.T) {
	for lang, c := range joinTemplates {
		if c.noticeUnknown == "" {
			t.Errorf("%s: no text for an unknown club", lang)
			continue
		}
		rendered, err := renderJoinRequestNotice(JoinRequestNotice{ApplicantName: "Jane", ApplicantEmail: "jane@example.org",
			BranchName: "Nowhere", UnknownClub: true}, lang)
		if err != nil {
			t.Fatal(err)
		}
		if !strings.Contains(rendered.plain, c.noticeUnknown) || strings.Contains(rendered.plain, c.noticeAction) {
			t.Errorf("%s: wrong instruction:\n%s", lang, rendered.plain)
		}
	}
}

func TestRenderUnlistedClubNotice_Localized(t *testing.T) {
	entry := "{\n  \"id\": \"abc\"\n}"
	for _, lang := range []string{"sv", "en", "ja", "tr", "es", "fr", "fi"} {
		if _, ok := unlistedTemplates[lang]; !ok {
			t.Errorf("%s: no template", lang)
		}
		rendered, err := renderUnlistedClubNotice(UnlistedClubNotice{CreatedBy: "admin@example.org", ClubName: "<b>Dojo</b>",
			Location: "Tromsø, NO", Organization: "WSKO", DirectoryEntry: entry}, lang)
		if err != nil {
			t.Fatal(err)
		}
		// The plain text is what gets copied, so the entry must be intact there.
		for _, want := range []string{entry, "admin@example.org", "Tromsø, NO", "WSKO"} {
			if !strings.Contains(rendered.plain, want) {
				t.Errorf("%s: missing %q in:\n%s", lang, want, rendered.plain)
			}
		}
		if strings.Contains(rendered.plain, "%!") || strings.Contains(rendered.html, "<b>Dojo") {
			t.Errorf("%s: badly rendered:\n%s", lang, rendered.html)
		}
	}
}
