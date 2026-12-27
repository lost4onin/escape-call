package main

import (
	"net/http"
	"net/http/httptest"
	"os"
	"strings"
	"testing"
)

func get(t *testing.T, path string) *http.Response {
	t.Helper()
	config, err := os.ReadFile("../../vercel.json")
	if err != nil {
		t.Fatal(err)
	}
	site, err := newSite("../../public", config)
	if err != nil {
		t.Fatal(err)
	}
	recorder := httptest.NewRecorder()
	site.ServeHTTP(recorder, httptest.NewRequest(http.MethodGet, path, nil))
	return recorder.Result()
}

func TestPageArrivesWithTheProductionHeaders(t *testing.T) {
	response := get(t, "/")
	if response.StatusCode != http.StatusOK {
		t.Fatalf("status %d", response.StatusCode)
	}
	for header, part := range map[string]string{
		"Content-Security-Policy":   "default-src 'none'",
		"Permissions-Policy":        "accelerometer=(self), gyroscope=(self), camera=(), microphone=()",
		"Strict-Transport-Security": "max-age=",
		"X-Content-Type-Options":    "nosniff",
	} {
		if got := response.Header.Get(header); !strings.Contains(got, part) {
			t.Errorf("%s = %q, want %q in it", header, got, part)
		}
	}
}

func TestFilesArriveAsWhatTheyAre(t *testing.T) {
	for path, kind := range map[string]string{
		"/js/main.js":           "text/javascript; charset=utf-8",
		"/manifest.webmanifest": "application/manifest+json",
	} {
		if got := get(t, path).Header.Get("Content-Type"); got != kind {
			t.Errorf("%s is %q, want %q", path, got, kind)
		}
	}
}

func TestNothingOutsidePublicIsServed(t *testing.T) {
	for _, path := range []string{"/missing.js", "/..%2fpackage.json", "/%2e%2e/vercel.json"} {
		if status := get(t, path).StatusCode; status == http.StatusOK {
			t.Errorf("%s was served", path)
		}
	}
}

func TestDamagedConfigIsRefused(t *testing.T) {
	for _, config := range []string{"{oops", "{}"} {
		if _, err := newSite("../../public", []byte(config)); err == nil {
			t.Errorf("%s was accepted", config)
		}
	}
}

func TestTheAPIIsWhereVercelPutsIt(t *testing.T) {
	for _, path := range []string{"/healthz", "/api/presets"} {
		response := get(t, path)
		if response.StatusCode != http.StatusOK || response.Header.Get("X-Request-Id") == "" {
			t.Errorf("%s: %d %v", path, response.StatusCode, response.Header)
		}
	}
}
