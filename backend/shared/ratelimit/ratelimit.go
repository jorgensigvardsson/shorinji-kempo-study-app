package ratelimit

import (
	"crypto/subtle"
	"net"
	"net/http"
	"net/netip"
	"strings"
	"sync"
	"time"
)

// Headers the service proxy on the web host (proxy/, NODE-PROXY.md) adds to
// every request it forwards. Behind it, every request reaches the service from
// the web host's address, so the proxy names the client in ProxyClientHeader,
// and proves it is the proxy with ProxyTokenHeader: a secret shared with this
// service. The proxy strips both from incoming requests.
const (
	ProxyTokenHeader  = "X-Service-Proxy-Token"
	ProxyClientHeader = "X-Service-Proxy-Client"
)

type bucket struct {
	tokens   float64
	lastSeen time.Time
}

// IPRateLimiter enforces a per-IP token-bucket rate limit.
// A single mutex guards the bucket map; with O(10s) of users contention is negligible.
type IPRateLimiter struct {
	mu      sync.Mutex
	buckets map[string]*bucket
	rate    float64 // tokens replenished per second
	burst   float64 // maximum token accumulation

	// The service proxy's secret (see ProxyTokenHeader). Empty: no request
	// may name its client, and every request is limited as before. Set once
	// at startup, before the limiter serves requests.
	proxyToken []byte
}

func New(ratePerSec, burst float64) *IPRateLimiter {
	l := &IPRateLimiter{
		buckets: make(map[string]*bucket),
		rate:    ratePerSec,
		burst:   burst,
	}
	go l.cleanup()
	return l
}

func (l *IPRateLimiter) allow(ip string) bool {
	l.mu.Lock()
	defer l.mu.Unlock()

	b, ok := l.buckets[ip]
	if !ok {
		b = &bucket{tokens: l.burst}
		l.buckets[ip] = b
	}

	now := time.Now()
	if !b.lastSeen.IsZero() {
		elapsed := now.Sub(b.lastSeen).Seconds()
		b.tokens += elapsed * l.rate
		if b.tokens > l.burst {
			b.tokens = l.burst
		}
	}
	b.lastSeen = now

	if b.tokens < 1 {
		return false
	}
	b.tokens--
	return true
}

// cleanup removes buckets that have been idle for more than 15 minutes.
func (l *IPRateLimiter) cleanup() {
	ticker := time.NewTicker(10 * time.Minute)
	defer ticker.Stop()
	for range ticker.C {
		cutoff := time.Now().Add(-15 * time.Minute)
		l.mu.Lock()
		for ip, b := range l.buckets {
			if b.lastSeen.Before(cutoff) {
				delete(l.buckets, ip)
			}
		}
		l.mu.Unlock()
	}
}

// TrustProxyToken sets the secret the service proxy sends in ProxyTokenHeader.
// Call it once, before the limiter serves requests; empty trusts nobody.
func (l *IPRateLimiter) TrustProxyToken(token string) {
	l.proxyToken = []byte(token)
}

// proxiedClient returns the client the service proxy names, when the request
// carries the proxy's secret and a valid address. Anything else is ignored, and
// the request is limited by its own address.
func (l *IPRateLimiter) proxiedClient(r *http.Request) (string, bool) {
	if len(l.proxyToken) == 0 {
		return "", false
	}
	token := r.Header.Get(ProxyTokenHeader)
	if subtle.ConstantTimeCompare([]byte(token), l.proxyToken) != 1 {
		return "", false
	}
	addr, err := netip.ParseAddr(strings.TrimSpace(r.Header.Get(ProxyClientHeader)))
	if err != nil {
		return "", false
	}
	return addr.Unmap().String(), true
}

// Middleware wraps a handler and returns 429 when the per-IP limit is exceeded.
func (l *IPRateLimiter) Middleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if !l.allow(l.clientIP(r)) {
			w.Header().Set("Content-Type", "application/json")
			w.Header().Set("Retry-After", "1")
			http.Error(w, `{"error":"rate limit exceeded"}`, http.StatusTooManyRequests)
			return
		}
		next.ServeHTTP(w, r)
	})
}

// clientIP extracts the real client IP from the request.
// Behind the service proxy, the client it names (see proxiedClient). Otherwise
// the rightmost X-Forwarded-For value: ACA's ingress always appends the real
// client IP, whereas leftmost values are client-supplied and must not be trusted.
func (l *IPRateLimiter) clientIP(r *http.Request) string {
	if ip, ok := l.proxiedClient(r); ok {
		return ip
	}
	if xff := r.Header.Get("X-Forwarded-For"); xff != "" {
		parts := strings.Split(xff, ",")
		return strings.TrimSpace(parts[len(parts)-1])
	}
	if xri := r.Header.Get("X-Real-IP"); xri != "" {
		return strings.TrimSpace(xri)
	}
	host, _, err := net.SplitHostPort(r.RemoteAddr)
	if err != nil {
		return r.RemoteAddr
	}
	return host
}
