package server

import (
	"net"
	"net/http"
	"sync"
	"time"
)

const maxVisitors = 10_000

type bucket struct {
	tokens float64
	seen   time.Time
}

// limiter is a token bucket per visitor, held in memory. Every function instance has
// its own, so on Vercel this is best effort: it slows a loop down, it does not count.
type limiter struct {
	mu        sync.Mutex
	buckets   map[string]bucket
	perMinute float64
	now       func() time.Time
}

func newLimiter(perMinute int, now func() time.Time) *limiter {
	return &limiter{buckets: map[string]bucket{}, perMinute: float64(perMinute), now: now}
}

func (l *limiter) allow(visitor string) bool {
	l.mu.Lock()
	defer l.mu.Unlock()
	at := l.now()
	mine, known := l.buckets[visitor]
	if !known {
		l.makeRoom(at)
		mine = bucket{tokens: l.perMinute, seen: at}
	}
	mine.tokens = min(l.perMinute, mine.tokens+at.Sub(mine.seen).Minutes()*l.perMinute)
	mine.seen = at
	allowed := mine.tokens >= 1
	if allowed {
		mine.tokens--
	}
	l.buckets[visitor] = mine
	return allowed
}

// makeRoom keeps the map bounded. A visitor gone for a minute has a full bucket again,
// so forgetting them changes nothing; if nobody has left, everybody starts afresh.
func (l *limiter) makeRoom(at time.Time) {
	if len(l.buckets) < maxVisitors {
		return
	}
	for visitor, b := range l.buckets {
		if at.Sub(b.seen) >= time.Minute {
			delete(l.buckets, visitor)
		}
	}
	if len(l.buckets) >= maxVisitors {
		clear(l.buckets)
	}
}

func withRateLimit(limit *limiter) middleware {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			if !limit.allow(visitorOf(r)) {
				w.Header().Set("Retry-After", "60")
				fail(w, r, KindRateLimited)
				return
			}
			next.ServeHTTP(w, r)
		})
	}
}

// visitorOf trusts X-Real-Ip because Vercel overwrites whatever the client put there.
func visitorOf(r *http.Request) string {
	if ip := net.ParseIP(r.Header.Get("X-Real-Ip")); ip != nil {
		return ip.String()
	}
	host, _, err := net.SplitHostPort(r.RemoteAddr)
	if err != nil {
		return r.RemoteAddr
	}
	return host
}
