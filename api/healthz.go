// Package handler holds the entry points Vercel looks for: one file, one function.
package handler

import (
	"net/http"

	"github.com/lost4onin/escape-call/server"
)

// Healthz answers /healthz.
func Healthz(w http.ResponseWriter, r *http.Request) {
	server.Default.Healthz.ServeHTTP(w, r)
}
