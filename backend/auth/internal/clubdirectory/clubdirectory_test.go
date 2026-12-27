package clubdirectory

import (
	"bytes"
	"errors"
	"io/fs"
	"os"
	"testing"

	"github.com/jorgensigvardsson/shorinji-kempo-study-app/backend/auth/internal/store"
)

// The frontend offers what is in its file and the service accepts what is in
// this one, so a club missing here is one nobody can apply to.
func TestDirectoryMatchesFrontend(t *testing.T) {
	source, err := os.ReadFile("../../../../frontend/src/assets/club-directory.json")
	if errors.Is(err, fs.ErrNotExist) {
		t.Skip("the frontend is not part of this checkout")
	}
	if err != nil {
		t.Fatal(err)
	}
	want, err := Generate(source)
	if err != nil {
		t.Fatal(err)
	}
	if !bytes.Equal(raw, want) {
		t.Fatal("directory.json is stale: run `go generate ./internal/clubdirectory` from backend/auth")
	}
}

// The entry mailed to the technical administrators has to come back out of the
// curated file as the same club, with the same id.
func TestSourceEntryRoundTrips(t *testing.T) {
	want := Club{ID: "11111111-1111-4111-8111-111111111111", Name: `Dojo "A & B"`, CountryCode: "NO", City: "Tromsø"}
	entry, err := SourceEntry(want, "2026-12-16")
	if err != nil {
		t.Fatal(err)
	}
	generated, err := Generate([]byte(`{"clubs":[` + entry + `]}`))
	if err != nil {
		t.Fatal(err)
	}
	if got := load(generated)[want.ID]; got != want {
		t.Fatalf("got %+v, want %+v", got, want)
	}
}

func TestDirectoryEntriesCanBecomeBranches(t *testing.T) {
	if len(clubs) == 0 {
		t.Fatal("empty directory")
	}
	for id, club := range clubs {
		if id == "" || club.Name == "" || !store.ValidCountryCode(club.CountryCode) {
			t.Errorf("unusable entry: %+v", club)
		}
	}
	if _, ok := Lookup("no-such-club"); ok {
		t.Error("found a club that is not in the directory")
	}
}
