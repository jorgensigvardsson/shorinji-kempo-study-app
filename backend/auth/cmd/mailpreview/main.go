// Command mailpreview writes local examples of the account emails for visual
// review in the existing Docker frontend. It does not start a server or send mail.
package main

import (
	"flag"
	"fmt"
	"log"
	"path/filepath"

	"github.com/jorgensigvardsson/shorinji-kempo-study-app/backend/auth/internal/email"
	"github.com/jorgensigvardsson/shorinji-kempo-study-app/backend/shared/envutil"
)

func main() {
	log.SetFlags(0)
	directory := flag.String("out", "../../frontend/mail-preview.local", "directory for generated examples")
	frontendURL := flag.String("frontend-url", envutil.String("SERVICE_FRONTEND_URL", "https://localhost:5173"), "app address used by links in the example emails")
	flag.Parse()
	if err := email.WritePreviews(*directory, *frontendURL); err != nil {
		log.Fatal(err)
	}
	absolute, err := filepath.Abs(*directory)
	if err != nil {
		log.Fatal(err)
	}
	fmt.Printf("Email previews written to %s\n", absolute)
}
