// Command local serves the site the way Vercel does, on this machine only.
// The headers come from vercel.json, so a policy that breaks the page breaks it here first.
package main

import (
	"encoding/json"
	"fmt"
	"log"
	"mime"
	"net/http"
	"os"
	"time"

	handler "github.com/lost4onin/escape-call/api"
)

const address = "localhost:4173"

func main() {
	config, err := os.ReadFile("vercel.json")
	if err != nil {
		log.Fatal(err)
	}
	site, err := newSite("public", config)
	if err != nil {
		log.Fatal(err)
	}
	log.Printf("http://%s", address)
	server := &http.Server{Addr: address, Handler: site, ReadHeaderTimeout: 5 * time.Second}
	log.Fatal(server.ListenAndServe())
}

// newSite serves the API and the files in dir, with the headers listed in a vercel.json.
func newSite(dir string, config []byte) (http.Handler, error) {
	var vercel struct {
		Headers []struct {
			Headers []struct{ Key, Value string }
		}
	}
	if err := json.Unmarshal(config, &vercel); err != nil {
		return nil, fmt.Errorf("vercel.json: %w", err)
	}
	if len(vercel.Headers) != 1 {
		return nil, fmt.Errorf("vercel.json: want one set of headers, got %d", len(vercel.Headers))
	}
	// Windows takes types from its registry, which has been known to call scripts plain text.
	for extension, kind := range map[string]string{
		".js":          "text/javascript; charset=utf-8",
		".webmanifest": "application/manifest+json",
	} {
		if err := mime.AddExtensionType(extension, kind); err != nil {
			return nil, err
		}
	}

	mux := http.NewServeMux()
	mux.HandleFunc("/healthz", handler.Healthz)
	mux.HandleFunc("/api/presets", handler.Presets)
	mux.Handle("/", http.FileServer(http.Dir(dir)))
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		for _, header := range vercel.Headers[0].Headers {
			w.Header().Set(header.Key, header.Value)
		}
		mux.ServeHTTP(w, r)
	}), nil
}
