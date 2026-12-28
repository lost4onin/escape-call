package server

import (
	"bytes"
	"encoding/json"
	"errors"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"
)

func ask(handler http.Handler, method string) *httptest.ResponseRecorder {
	recorder := httptest.NewRecorder()
	handler.ServeHTTP(recorder, httptest.NewRequest(method, "/", nil))
	return recorder
}

func failureOf(t *testing.T, recorder *httptest.ResponseRecorder) errorBody {
	t.Helper()
	var body errorBody
	if err := json.Unmarshal(recorder.Body.Bytes(), &body); err != nil {
		t.Fatalf("%q: %v", recorder.Body, err)
	}
	return body
}

var roomy = Config{RateLimitPerMinute: 60}

func quiet() *slog.Logger { return slog.New(slog.DiscardHandler) }

func TestHealthzAnswersWithTheHeadersOn(t *testing.T) {
	response := ask(New(roomy, nil, quiet(), time.Now).Healthz, http.MethodGet)
	if response.Code != http.StatusOK || strings.TrimSpace(response.Body.String()) != `{"status":"ok"}` {
		t.Fatalf("%d %s", response.Code, response.Body)
	}
	for _, header := range []string{
		"Content-Security-Policy", "Strict-Transport-Security", "Referrer-Policy", "X-Request-Id",
	} {
		if response.Header().Get(header) == "" {
			t.Errorf("%s is missing", header)
		}
	}
	if got := response.Header().Get("X-Content-Type-Options"); got != "nosniff" {
		t.Errorf("X-Content-Type-Options = %q", got)
	}
}

func TestOnlyReadingIsAllowed(t *testing.T) {
	healthz := New(roomy, nil, quiet(), time.Now).Healthz
	for method, status := range map[string]int{
		http.MethodGet:    http.StatusOK,
		http.MethodHead:   http.StatusOK,
		http.MethodPost:   http.StatusMethodNotAllowed,
		http.MethodDelete: http.StatusMethodNotAllowed,
	} {
		response := ask(healthz, method)
		if response.Code != status {
			t.Errorf("%s got %d, want %d", method, response.Code, status)
		}
		if status == http.StatusOK {
			continue
		}
		body := failureOf(t, response)
		if body.Error.Kind != KindMethod || body.RequestID != response.Header().Get("X-Request-Id") {
			t.Errorf("%s got %+v", method, body)
		}
	}
}

func TestPanicIsLoggedAndNotShown(t *testing.T) {
	var log bytes.Buffer
	logger := slog.New(slog.NewJSONHandler(&log, nil))
	broken := http.HandlerFunc(func(http.ResponseWriter, *http.Request) { panic("the wire is cut") })
	response := ask(chain(broken, withRequestID, withLog(logger, time.Now), withRecover(logger)), http.MethodGet)

	if response.Code != http.StatusInternalServerError || failureOf(t, response).Error.Kind != KindInternal {
		t.Errorf("%d %s", response.Code, response.Body)
	}
	if strings.Contains(response.Body.String(), "wire") {
		t.Error("the visitor was told about the wire")
	}
	if !strings.Contains(log.String(), "the wire is cut") || !strings.Contains(log.String(), `"status":500`) {
		t.Errorf("log: %s", &log)
	}
}

func TestRequestsHaveADeadline(t *testing.T) {
	ask(withTimeout(http.HandlerFunc(func(_ http.ResponseWriter, r *http.Request) {
		if _, ok := r.Context().Deadline(); !ok {
			t.Error("no deadline")
		}
	})), http.MethodGet)
}

type deadLine struct{ http.ResponseWriter }

func (deadLine) Write([]byte) (int, error) { return 0, errors.New("nobody there") }

func TestALostReplyIsLogged(t *testing.T) {
	var log bytes.Buffer
	handler := New(roomy, nil, slog.New(slog.NewJSONHandler(&log, nil)), time.Now).Healthz
	handler.ServeHTTP(deadLine{httptest.NewRecorder()}, httptest.NewRequest(http.MethodGet, "/", nil))
	if !strings.Contains(log.String(), "nobody there") {
		t.Errorf("log: %s", &log)
	}
}
