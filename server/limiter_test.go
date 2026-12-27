package server

import (
	"net/http"
	"net/http/httptest"
	"strconv"
	"testing"
	"time"
)

type clock struct{ at time.Time }

func (c *clock) now() time.Time { return c.at }

func TestBucketEmptiesAndRefills(t *testing.T) {
	c := &clock{at: time.Unix(0, 0)}
	limit := newLimiter(2, c.now)
	for i, step := range []struct {
		wait    time.Duration
		allowed bool
	}{
		{0, true}, {0, true}, {0, false},
		{29 * time.Second, false}, {time.Second, true}, {0, false},
		{time.Hour, true}, {0, true}, {0, false},
	} {
		c.at = c.at.Add(step.wait)
		if got := limit.allow("a"); got != step.allowed {
			t.Errorf("step %d: allowed = %v", i, got)
		}
	}
	if !limit.allow("b") {
		t.Error("one visitor paid for another")
	}
}

func TestTheMapStaysBounded(t *testing.T) {
	c := &clock{at: time.Unix(0, 0)}
	limit := newLimiter(1, c.now)
	for i := range maxVisitors {
		limit.allow(strconv.Itoa(i))
	}
	c.at = c.at.Add(30 * time.Second)
	limit.allow("0")
	c.at = c.at.Add(30 * time.Second)
	limit.allow("newcomer")
	if got := len(limit.buckets); got != 2 {
		t.Errorf("%d buckets, want only the two recent ones", got)
	}
	for i := range 2 * maxVisitors {
		limit.allow("crowd" + strconv.Itoa(i))
	}
	if got := len(limit.buckets); got > maxVisitors {
		t.Errorf("%d buckets", got)
	}
}

func TestTooManyRequestsAreTurnedAway(t *testing.T) {
	handler := New(Config{RateLimitPerMinute: 1}, nil, quiet(), time.Now).Healthz
	ask(handler, http.MethodGet)
	response := ask(handler, http.MethodGet)
	if response.Code != http.StatusTooManyRequests || failureOf(t, response).Error.Kind != KindRateLimited {
		t.Errorf("%d %s", response.Code, response.Body)
	}
	if response.Header().Get("Retry-After") == "" {
		t.Error("no Retry-After")
	}
}

func TestVisitorIsTheAddressVercelReports(t *testing.T) {
	for _, c := range []struct{ header, remote, want string }{
		{"203.0.113.9", "10.0.0.1:99", "203.0.113.9"},
		{"", "10.0.0.1:99", "10.0.0.1"},
		{"not an address", "[::1]:99", "::1"},
		{"", "odd", "odd"},
	} {
		request := httptest.NewRequest(http.MethodGet, "/", nil)
		request.Header.Set("X-Real-Ip", c.header)
		request.RemoteAddr = c.remote
		if got := visitorOf(request); got != c.want {
			t.Errorf("%+v: got %q", c, got)
		}
	}
}
