package store

import (
	"context"
	"encoding/json"
	"net/http"
	"sync"
	"sync/atomic"
	"testing"
	"time"

	"github.com/Azure/azure-sdk-for-go/sdk/azcore"
	"github.com/Azure/azure-sdk-for-go/sdk/azcore/runtime"
	"github.com/Azure/azure-sdk-for-go/sdk/data/azcosmos"
)

// Models Cosmos' read + If-Match delete contract without an Azure connection.
// A production integration check against real Cosmos remains a staging check.
type welcomeCosmosFake struct {
	mu      sync.Mutex
	data    []byte
	etag    azcore.ETag
	guarded bool
}

func (f *welcomeCosmosFake) CreateItem(_ context.Context, _ azcosmos.PartitionKey, data []byte, _ *azcosmos.ItemOptions) (azcosmos.ItemResponse, error) {
	f.mu.Lock()
	defer f.mu.Unlock()
	f.data = append([]byte(nil), data...)
	return azcosmos.ItemResponse{}, nil
}
func (f *welcomeCosmosFake) ReadItem(_ context.Context, _ azcosmos.PartitionKey, _ string, _ *azcosmos.ItemOptions) (azcosmos.ItemResponse, error) {
	f.mu.Lock()
	defer f.mu.Unlock()
	if f.data == nil {
		return azcosmos.ItemResponse{}, &azcore.ResponseError{StatusCode: http.StatusNotFound}
	}
	return azcosmos.ItemResponse{Value: append([]byte(nil), f.data...), Response: azcosmos.Response{ETag: f.etag}}, nil
}
func (f *welcomeCosmosFake) DeleteItem(_ context.Context, _ azcosmos.PartitionKey, _ string, options *azcosmos.ItemOptions) (azcosmos.ItemResponse, error) {
	f.mu.Lock()
	defer f.mu.Unlock()
	if options == nil || options.IfMatchEtag == nil {
		return azcosmos.ItemResponse{}, &azcore.ResponseError{StatusCode: 400}
	}
	f.guarded = true
	if f.data == nil || *options.IfMatchEtag != f.etag {
		return azcosmos.ItemResponse{}, &azcore.ResponseError{StatusCode: 412}
	}
	f.data = nil
	return azcosmos.ItemResponse{}, nil
}
func (*welcomeCosmosFake) NewQueryItemsPager(string, azcosmos.PartitionKey, *azcosmos.QueryOptions) *runtime.Pager[azcosmos.QueryItemsResponse] {
	panic("unused in consumption tests")
}

func TestWelcomeCosmos_ConcurrentClaimsHaveOneWinner(t *testing.T) {
	secret, link, _ := NewWelcomeLink("user-1", "person@example.org")
	fake := &welcomeCosmosFake{etag: azcore.ETag("version-1")}
	s := &CosmosWelcomeLinkStore{container: fake}
	if err := s.Create(link); err != nil {
		t.Fatal(err)
	}
	var successes atomic.Int32
	var workers sync.WaitGroup
	for i := 0; i < 20; i++ {
		workers.Add(1)
		go func() {
			defer workers.Done()
			got, err := s.Consume(secret)
			if err != nil {
				t.Errorf("consume: %v", err)
			}
			if got != nil {
				successes.Add(1)
			}
		}()
	}
	workers.Wait()
	if successes.Load() != 1 || !fake.guarded {
		t.Fatalf("winners=%d; guarded=%v", successes.Load(), fake.guarded)
	}
	if got, err := s.Consume(secret); err != nil || got != nil {
		t.Fatal("claimed credential reused")
	}
}

func TestWelcomeCosmos_ExpiryAndETagConflictFailClosed(t *testing.T) {
	secret, link, _ := NewWelcomeLink("user-1", "person@example.org")
	link.ExpiresAt = time.Now().Add(-time.Hour).Format(time.RFC3339)
	fake := &welcomeCosmosFake{etag: azcore.ETag("v1")}
	fake.data, _ = json.Marshal(link)
	s := &CosmosWelcomeLinkStore{container: fake}
	if got, err := s.Consume(secret); err != nil || got != nil {
		t.Fatal("expired credential accepted")
	}
	if fake.guarded {
		t.Fatal("expired credential consumed rather than left for TTL cleanup")
	}
	if !cosmosMissingOrClaimed(&azcore.ResponseError{StatusCode: 412}) || cosmosMissingOrClaimed(&azcore.ResponseError{StatusCode: 500}) {
		t.Fatal("storage failure confused with concurrent claim")
	}
}
