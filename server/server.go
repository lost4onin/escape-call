// Package server is the small API behind the page: whether it is up, and who might call.
package server

import (
	"log/slog"
	"net/http"
	"os"
	"time"
)

// Server holds one handler per endpoint, because Vercel runs each as its own function.
type Server struct {
	Healthz http.Handler
	Presets http.Handler
}

// Default is the server as it runs in production.
var Default = mustLoad()

func mustLoad() Server {
	config, err := LoadConfig(os.Getenv)
	if err != nil {
		panic(err)
	}
	presets, err := parsePresets(builtInPresets)
	if err != nil {
		panic(err)
	}
	return New(config, presets, slog.New(slog.NewJSONHandler(os.Stdout, nil)), time.Now)
}

// New wires every endpoint to what it needs.
func New(config Config, store PresetStore, logger *slog.Logger, now func() time.Time) Server {
	limit := newLimiter(config.RateLimitPerMinute, now)
	wrap := func(handler http.HandlerFunc) http.Handler {
		return chain(handler,
			withRequestID, withLog(logger, now), withSecurityHeaders, withRecover(logger),
			withRateLimit(limit), withTimeout, onlyGet)
	}
	return Server{
		Healthz: wrap(healthz),
		Presets: wrap(listPresets(store, logger)),
	}
}

func healthz(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Cache-Control", "no-store")
	respond(w, r, http.StatusOK, map[string]string{"status": "ok"})
}
