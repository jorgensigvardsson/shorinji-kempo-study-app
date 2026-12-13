package ratelimit

import (
	"net/http/httptest"
	"testing"
)

const (
	secret  = "s3cret-proxy-token"
	webHost = "86.106.25.10" // the service proxy's (shared) outbound address
	client  = "198.51.100.7"
	forged  = "203.0.113.66"
)

func newLimiter(token string) *IPRateLimiter {
	l := &IPRateLimiter{buckets: map[string]*bucket{}, rate: 1, burst: 1}
	l.TrustProxyToken(token)
	return l
}

// clientIPOf asks the limiter about a request as the service sees it:
// X-Forwarded-For as ACA's ingress leaves it, plus whatever proxy headers the
// caller sent.
func clientIPOf(l *IPRateLimiter, xff, token, proxyClient string) string {
	r := httptest.NewRequest("GET", "/", nil)
	r.RemoteAddr = "10.0.0.1:1234"
	if xff != "" {
		r.Header.Set("X-Forwarded-For", xff)
	}
	if token != "" {
		r.Header.Set(ProxyTokenHeader, token)
	}
	if proxyClient != "" {
		r.Header.Set(ProxyClientHeader, proxyClient)
	}
	return l.clientIP(r)
}

func TestClientIP(t *testing.T) {
	cases := []struct {
		name                    string
		configured              string
		xff, token, proxyClient string
		want                    string
	}{
		// Straight to the service: ACA appends the connecting address.
		{"direct", secret, client, "", "", client},
		{"direct, forged leftmost entry", secret, forged + ", " + client, "", "", client},

		// Through the service proxy: ACA appends the web host's address, and
		// the proxy names the client with the secret.
		{"via proxy", secret, webHost, secret, client, client},
		{"via proxy, IPv6 client", secret, webHost, secret, "2001:db8::7", "2001:db8::7"},
		{"via proxy, IPv4-mapped client", secret, webHost, secret, "::ffff:" + client, client},

		// Naming a client without the secret changes nothing: another account
		// on the web host's shared server, or anybody calling the service
		// directly, is limited by its own address.
		{"client header without token", secret, webHost, "", forged, webHost},
		{"client header with wrong token", secret, webHost, "guess", forged, webHost},
		{"client header with token prefix", secret, webHost, secret[:5], forged, webHost},
		{"direct with client header, no token", secret, client, "", forged, client},

		// The right secret but no usable client: fall back, never trust junk.
		{"token without client", secret, webHost, secret, "", webHost},
		{"token with junk client", secret, webHost, secret, "not-an-ip", webHost},

		// No secret configured: nobody may name a client, whatever they send.
		{"unconfigured, empty token", "", webHost, "", forged, webHost},
		{"unconfigured, any token", "", webHost, "anything", forged, webHost},
	}
	for _, c := range cases {
		t.Run(c.name, func(t *testing.T) {
			got := clientIPOf(newLimiter(c.configured), c.xff, c.token, c.proxyClient)
			if got != c.want {
				t.Errorf("clientIP = %q, want %q", got, c.want)
			}
		})
	}
}

func TestClientIPFallbacks(t *testing.T) {
	l := newLimiter(secret)
	if got := clientIPOf(l, "", "", ""); got != "10.0.0.1" {
		t.Errorf("without any header: got %q, want the socket address", got)
	}
}

// The point of the exercise: two people behind the proxy are two buckets.
func TestClientsBehindTheProxyHaveTheirOwnBuckets(t *testing.T) {
	l := newLimiter(secret)
	a := clientIPOf(l, webHost, secret, "198.51.100.1")
	b := clientIPOf(l, webHost, secret, "198.51.100.2")
	// Burst 1: a second request in the same bucket is refused at once.
	if !l.allow(a) || !l.allow(b) {
		t.Fatal("two clients behind the proxy should each get their own bucket")
	}
	if l.allow(a) {
		t.Error("the same client should still be limited")
	}
}
