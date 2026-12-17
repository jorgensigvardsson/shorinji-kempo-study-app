// Package push signs and delivers Web Push messages to browser push services
// using the standard Web Push Protocol + VAPID. It wraps webpush-go, which
// handles ECDH payload encryption and VAPID JWT signing.
package push

import (
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"strings"
	"time"

	webpush "github.com/SherClockHolmes/webpush-go"

	"github.com/jorgensigvardsson/shorinji-kempo-study-app/backend/persistence/internal/store"
)

// Payload is the JSON delivered to the service worker's push handler.
type Payload struct {
	Title string `json:"title"`
	Body  string `json:"body"`
	URL   string `json:"url,omitempty"`
}

// Sender holds the VAPID credentials and delivers notifications.
type Sender struct {
	publicKey  string
	privateKey string
	subject    string // bare e-mail address or an https: site URL, see New
}

// New returns a Sender. publicKey/privateKey are the VAPID key pair (base64url);
// subject is the VAPID subject required by the protocol, "mailto:you@example.com"
// or a site URL.
//
// webpush-go puts "mailto:" in front of anything that is not an https: URL, so a
// subject already written the way the protocol spells it would be signed as
// "mailto:mailto:...". Apple refuses a token whose subject is malformed, so the
// prefix comes off here and the library puts the only one back.
func New(publicKey, privateKey, subject string) *Sender {
	subject = strings.TrimSpace(strings.TrimPrefix(strings.TrimSpace(subject), "mailto:"))
	return &Sender{publicKey: publicKey, privateKey: privateKey, subject: subject}
}

// PublicKey returns the VAPID public key the client needs to subscribe.
func (s *Sender) PublicKey() string { return s.publicKey }

// ErrGone signals that the push service reported the subscription as permanently
// invalid (404/410/403). The caller should delete the stored subscription. Send
// wraps it with the response that led there, so test for it with errors.Is.
var ErrGone = errors.New("subscription gone")

const (
	// compactRecordSize is the size an ordinary message is padded to, and so the
	// size of the request body. The library's default of 4096 is the most the
	// protocol allows, but Mozilla answers 413 to it for some Firefox
	// subscriptions: those are relayed through a service with a 4096-byte limit of
	// its own, which the message has to fit inside after growing by a third in
	// base64.
	compactRecordSize = 2048

	// recordOverhead is what a record holds besides the payload: an 86-byte
	// header, a padding delimiter and a 16-byte authentication tag.
	recordOverhead = 86 + 1 + 16
)

// recordSizeFor returns the record size to send a payload of n bytes in. A message
// too long for the compact size still goes out at the maximum, which reaches every
// service that accepts it, rather than failing for everybody.
func recordSizeFor(n int) uint32 {
	if n+recordOverhead <= compactRecordSize {
		return compactRecordSize
	}
	return webpush.MaxRecordSize
}

// Send delivers payload to a single subscription. The error wraps ErrGone when the
// push service responds 404/410/403, so the caller can prune the dead subscription.
func (s *Sender) Send(sub *store.PushSubscription, payload Payload) error {
	body, err := json.Marshal(payload)
	if err != nil {
		return fmt.Errorf("marshal payload: %w", err)
	}

	resp, err := webpush.SendNotification(body, &webpush.Subscription{
		Endpoint: sub.Endpoint,
		Keys:     webpush.Keys{P256dh: sub.P256dh, Auth: sub.Auth},
	}, &webpush.Options{
		Subscriber:      s.subject,
		VAPIDPublicKey:  s.publicKey,
		VAPIDPrivateKey: s.privateKey,
		RecordSize:      recordSizeFor(len(body)),
		TTL:             24 * 60 * 60, // seconds the push service may hold the message
	})
	if err != nil {
		return fmt.Errorf("send notification: %w", err)
	}
	defer resp.Body.Close()
	// The body says why a message was refused — Apple answers 403 both for a key
	// that does not match and for a token it cannot accept, and only the reason
	// tells them apart.
	reason, _ := io.ReadAll(io.LimitReader(resp.Body, 256))
	io.Copy(io.Discard, resp.Body) // drain so the connection can be reused

	switch {
	// 403 means the VAPID key no longer matches this subscription — as dead as
	// 404/410, just reported differently.
	case resp.StatusCode == http.StatusNotFound || resp.StatusCode == http.StatusGone || resp.StatusCode == http.StatusForbidden:
		return fmt.Errorf("%w: push service responded %d %q", ErrGone, resp.StatusCode, reason)
	case resp.StatusCode >= 200 && resp.StatusCode < 300:
		return nil
	default:
		return fmt.Errorf("push service responded %d %q", resp.StatusCode, reason)
	}
}

// BroadcastResult summarises a broadcast run.
type BroadcastResult struct {
	Sent   int `json:"sent"`
	Pruned int `json:"pruned"`
	Failed int `json:"failed"`
}

// Pruner deletes a dead subscription by endpoint.
type Pruner interface {
	DeleteSubscription(endpoint string) error
}

// Broadcast sends payload to every subscription, pruning the ones the push
// service reports as gone. Other failures are counted but left in place so a
// transient outage doesn't drop subscriptions.
func (s *Sender) Broadcast(subs []*store.PushSubscription, payload Payload, pruner Pruner, logf func(string, ...any)) BroadcastResult {
	var res BroadcastResult
	for _, sub := range subs {
		err := s.Send(sub, payload)
		switch {
		case err == nil:
			res.Sent++
		case errors.Is(err, ErrGone):
			res.Pruned++
			// Pruning is silent to the user whose device it was, so the log has to
			// be able to say which service asked for it and why.
			if logf != nil {
				logf("push: pruning a subscription at %s: %v", endpointHost(sub.Endpoint), err)
			}
			if delErr := pruner.DeleteSubscription(sub.Endpoint); delErr != nil && logf != nil {
				logf("push: prune %s: %v", sub.Endpoint, delErr)
			}
		default:
			res.Failed++
			if logf != nil {
				logf("push: send %s: %v", sub.Endpoint, err)
			}
		}
	}
	return res
}

// endpointHost names the push service behind an endpoint, leaving out the path that
// identifies the device.
func endpointHost(endpoint string) string {
	u, err := url.Parse(endpoint)
	if err != nil || u.Host == "" {
		return "unknown host"
	}
	return u.Host
}

// NowRFC3339 is a tiny helper for handlers building subscription timestamps.
func NowRFC3339() string { return time.Now().UTC().Format(time.RFC3339) }
