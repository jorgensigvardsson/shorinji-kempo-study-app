package store

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"

	"github.com/Azure/azure-sdk-for-go/sdk/azcore"
	"github.com/Azure/azure-sdk-for-go/sdk/azcore/runtime"
	"github.com/Azure/azure-sdk-for-go/sdk/data/azcosmos"
)

type welcomeContainer interface {
	CreateItem(context.Context, azcosmos.PartitionKey, []byte, *azcosmos.ItemOptions) (azcosmos.ItemResponse, error)
	ReadItem(context.Context, azcosmos.PartitionKey, string, *azcosmos.ItemOptions) (azcosmos.ItemResponse, error)
	DeleteItem(context.Context, azcosmos.PartitionKey, string, *azcosmos.ItemOptions) (azcosmos.ItemResponse, error)
	NewQueryItemsPager(string, azcosmos.PartitionKey, *azcosmos.QueryOptions) *runtime.Pager[azcosmos.QueryItemsResponse]
}

type CosmosWelcomeLinkStore struct{ container welcomeContainer }

// Provision only this additive container. Existing users and containers are
// untouched. Its TTL removes unused credentials after one day.
func NewCosmosWelcomeLinkStore(endpoint, key, database, container string) (*CosmosWelcomeLinkStore, error) {
	credential, err := azcosmos.NewKeyCredential(key)
	if err != nil {
		return nil, err
	}
	client, err := azcosmos.NewClientWithKey(endpoint, credential, nil)
	if err != nil {
		return nil, err
	}
	db, err := client.NewDatabase(database)
	if err != nil {
		return nil, err
	}
	ttl := int32(WelcomeLinkTTL.Seconds())
	_, err = db.CreateContainer(context.Background(), azcosmos.ContainerProperties{
		ID:                     container,
		PartitionKeyDefinition: azcosmos.PartitionKeyDefinition{Paths: []string{"/id"}, Kind: azcosmos.PartitionKeyKindHash},
		DefaultTimeToLive:      &ttl,
		IndexingPolicy: &azcosmos.IndexingPolicy{
			Automatic: true, IndexingMode: azcosmos.IndexingMode("consistent"),
			IncludedPaths: []azcosmos.IncludedPath{{Path: "/userId/?"}},
			ExcludedPaths: []azcosmos.ExcludedPath{{Path: "/*"}},
		},
	}, nil)
	if err != nil && !isConflict(err) {
		return nil, fmt.Errorf("create welcome link container: %w", err)
	}
	cc, err := client.NewContainer(database, container)
	if err != nil {
		return nil, err
	}
	return &CosmosWelcomeLinkStore{container: cc}, nil
}

func (s *CosmosWelcomeLinkStore) Create(link *WelcomeLink) error {
	data, err := json.Marshal(link)
	if err != nil {
		return err
	}
	_, err = s.container.CreateItem(context.Background(), azcosmos.NewPartitionKeyString(link.ID), data, nil)
	return err
}

func (s *CosmosWelcomeLinkStore) Consume(secret string) (*WelcomeLink, error) {
	key, ok := welcomeKey(secret)
	if !ok {
		return nil, nil
	}
	ctx := context.Background()
	pk := azcosmos.NewPartitionKeyString(key)
	response, err := s.container.ReadItem(ctx, pk, key, nil)
	if cosmosMissingOrClaimed(err) {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	var link WelcomeLink
	if err := json.Unmarshal(response.Value, &link); err != nil {
		return nil, err
	}
	if !link.valid(key) {
		return nil, nil
	}
	etag := response.ETag
	_, err = s.container.DeleteItem(ctx, pk, key, &azcosmos.ItemOptions{IfMatchEtag: &etag})
	if cosmosMissingOrClaimed(err) {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	return &link, nil
}

func (s *CosmosWelcomeLinkStore) Find(secret string) (*WelcomeLink, error) {
	key, ok := welcomeKey(secret)
	if !ok {
		return nil, nil
	}
	response, err := s.container.ReadItem(context.Background(), azcosmos.NewPartitionKeyString(key), key, nil)
	if cosmosMissingOrClaimed(err) {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	var link WelcomeLink
	if err := json.Unmarshal(response.Value, &link); err != nil {
		return nil, err
	}
	if !link.valid(key) {
		return nil, nil
	}
	return &link, nil
}

func cosmosMissingOrClaimed(err error) bool {
	var response *azcore.ResponseError
	return errors.As(err, &response) && (response.StatusCode == http.StatusNotFound || response.StatusCode == http.StatusPreconditionFailed)
}

func (s *CosmosWelcomeLinkStore) DeleteByUserID(userID string) error {
	ctx := context.Background()
	pager := s.container.NewQueryItemsPager("SELECT c.id FROM c WHERE c.userId = @uid", azcosmos.NewPartitionKey(),
		&azcosmos.QueryOptions{QueryParameters: []azcosmos.QueryParameter{{Name: "@uid", Value: userID}}})
	var ids []string
	for pager.More() {
		page, err := pager.NextPage(ctx)
		if err != nil {
			return err
		}
		for _, data := range page.Items {
			var link WelcomeLink
			if err := json.Unmarshal(data, &link); err != nil {
				return err
			}
			ids = append(ids, link.ID)
		}
	}
	for _, id := range ids {
		_, err := s.container.DeleteItem(ctx, azcosmos.NewPartitionKeyString(id), id, nil)
		if err != nil && !cosmosMissingOrClaimed(err) {
			return err
		}
	}
	return nil
}
