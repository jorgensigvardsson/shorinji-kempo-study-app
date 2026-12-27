// Command gen refreshes the service's copy of the club directory from the
// curated frontend file. Run it through `go generate ./internal/clubdirectory`,
// which starts it in the clubdirectory package's own directory.
package main

import (
	"log"
	"os"

	"github.com/jorgensigvardsson/shorinji-kempo-study-app/backend/auth/internal/clubdirectory"
)

func main() {
	source, err := os.ReadFile("../../../../frontend/src/assets/club-directory.json")
	if err != nil {
		log.Fatal(err)
	}
	out, err := clubdirectory.Generate(source)
	if err != nil {
		log.Fatal(err)
	}
	if err := os.WriteFile("directory.json", out, 0o644); err != nil {
		log.Fatal(err)
	}
}
