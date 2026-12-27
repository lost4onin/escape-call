package handler

import (
	"net/http"

	"github.com/lost4onin/escape-call/server"
)

// Presets answers /api/presets.
func Presets(w http.ResponseWriter, r *http.Request) {
	server.Default.Presets.ServeHTTP(w, r)
}
