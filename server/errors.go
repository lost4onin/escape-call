package server

import (
	"encoding/json"
	"log/slog"
	"net/http"
)

// Kind says what went wrong, in words a client can branch on.
type Kind string

const (
	KindMethod      Kind = "method_not_allowed"
	KindRateLimited Kind = "rate_limited"
	KindInternal    Kind = "internal"
)

var failures = map[Kind]struct {
	status  int
	message string
}{
	KindMethod:      {http.StatusMethodNotAllowed, "This address only answers GET."},
	KindRateLimited: {http.StatusTooManyRequests, "Too many requests. Wait a minute."},
	KindInternal:    {http.StatusInternalServerError, "Something broke here, not there."},
}

type errorBody struct {
	Error struct {
		Kind    Kind   `json:"kind"`
		Message string `json:"message"`
	} `json:"error"`
	RequestID string `json:"request_id"`
}

// fail is the only place an error becomes a response.
func fail(w http.ResponseWriter, r *http.Request, kind Kind) {
	failure := failures[kind]
	body := errorBody{RequestID: requestID(r.Context())}
	body.Error.Kind = kind
	body.Error.Message = failure.message
	w.Header().Set("Cache-Control", "no-store")
	respond(w, r, failure.status, body)
}

func respond(w http.ResponseWriter, r *http.Request, status int, body any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(status)
	if err := json.NewEncoder(w).Encode(body); err != nil {
		slog.WarnContext(r.Context(), "reply not delivered", "request_id", requestID(r.Context()), "error", err)
	}
}
