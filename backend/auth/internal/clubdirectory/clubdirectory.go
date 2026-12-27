// Package clubdirectory is the service's own copy of the registration club
// directory.
//
// The frontend searches frontend/src/assets/club-directory.json and sends the id
// of what was chosen. That is input like any other: without a copy to look the
// id up in, a hand-made request could put an invented club into the
// organization as soon as somebody approved it. Only the fields a branch needs
// are kept here; the curated file stays in the frontend.
//
// After editing the curated file, run `go generate ./internal/clubdirectory`
// from backend/auth. A test fails while the two differ.
package clubdirectory

import (
	"bytes"
	_ "embed"
	"encoding/json"
	"fmt"
	"strings"
)

//go:generate go run ./gen

// Club is one directory entry. City is empty where the source names no town.
type Club struct {
	ID          string `json:"id"`
	Name        string `json:"name"`
	CountryCode string `json:"countryCode"`
	City        string `json:"city,omitempty"`
}

//go:embed directory.json
var raw []byte

var clubs = load(raw)

func load(data []byte) map[string]Club {
	var list []Club
	if err := json.Unmarshal(data, &list); err != nil {
		// The file is compiled in, so this is a broken build rather than a
		// condition to recover from.
		panic(fmt.Sprintf("clubdirectory: %v", err))
	}
	byID := make(map[string]Club, len(list))
	for _, club := range list {
		byID[club.ID] = club
	}
	return byID
}

// Lookup returns the directory entry with this id.
func Lookup(id string) (Club, bool) {
	club, ok := clubs[id]
	return club, ok
}

// Contains reports whether the directory has a club by this name in this
// country, ignoring case.
func Contains(name, countryCode string) bool {
	for _, club := range clubs {
		if club.CountryCode == countryCode && strings.EqualFold(club.Name, name) {
			return true
		}
	}
	return false
}

// SourceEntry writes a club the way the curated frontend file does, ready to be
// pasted into it. The id has to survive the trip: it is what ties the entry to
// the branch that was created while the directory still lacked the club.
func SourceEntry(club Club, checkedAt string) (string, error) {
	var out bytes.Buffer
	enc := json.NewEncoder(&out)
	enc.SetEscapeHTML(false)
	enc.SetIndent("", "  ")
	err := enc.Encode(struct {
		ID              string  `json:"id"`
		Name            string  `json:"name"`
		CountryCode     string  `json:"country_code"`
		City            string  `json:"city"`
		Address         *string `json:"address"`
		SourceURL       *string `json:"source_url"`
		SourceCheckedAt string  `json:"source_checked_at"`
		Status          string  `json:"status"`
	}{ID: club.ID, Name: club.Name, CountryCode: club.CountryCode, City: club.City,
		SourceCheckedAt: checkedAt, Status: "added_by_app_administrator"})
	return strings.TrimSpace(out.String()), err
}

// Generate turns the curated frontend file into the copy embedded here.
func Generate(source []byte) ([]byte, error) {
	var curated struct {
		Clubs []struct {
			ID          string `json:"id"`
			Name        string `json:"name"`
			CountryCode string `json:"country_code"`
			City        string `json:"city"`
		} `json:"clubs"`
	}
	if err := json.Unmarshal(source, &curated); err != nil {
		return nil, err
	}
	// One entry per line, so a change to the directory is readable in a diff.
	out := []byte("[\n")
	for i, c := range curated.Clubs {
		line, err := json.Marshal(Club{ID: c.ID, Name: c.Name, CountryCode: c.CountryCode, City: c.City})
		if err != nil {
			return nil, err
		}
		out = append(out, line...)
		if i < len(curated.Clubs)-1 {
			out = append(out, ',')
		}
		out = append(out, '\n')
	}
	return append(out, "]\n"...), nil
}
