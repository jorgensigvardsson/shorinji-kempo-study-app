package org

import "github.com/jorgensigvardsson/shorinji-kempo-study-app/backend/auth/internal/store"

// CanonicalUsers resolves reviewed club aliases without rewriting user records,
// user ids or their personal documents. Queries include retained old identities.
func CanonicalUsers(s store.UserStore, tree *Tree) store.UserStore {
	if _, ok := s.(*canonicalUsers); ok {
		return s
	}
	return &canonicalUsers{UserStore: s, tree: tree}
}

type canonicalUsers struct {
	store.UserStore
	tree *Tree
}

func (s *canonicalUsers) canonical(user *store.User) *store.User {
	if user == nil {
		return nil
	}
	copy := *user
	copy.BranchID = s.tree.CanonicalBranchID(user.BranchID)
	return &copy
}

func (s *canonicalUsers) FindByID(id string) (*store.User, error) {
	u, err := s.UserStore.FindByID(id)
	return s.canonical(u), err
}
func (s *canonicalUsers) FindByLinkedIdentity(provider, sub string) (*store.User, error) {
	u, err := s.UserStore.FindByLinkedIdentity(provider, sub)
	return s.canonical(u), err
}
func (s *canonicalUsers) List() ([]*store.User, error) {
	users, err := s.UserStore.List()
	for i, user := range users {
		users[i] = s.canonical(user)
	}
	return users, err
}
func (s *canonicalUsers) identities(ids []string) []string {
	set := map[string]bool{}
	for _, id := range ids {
		if id == "" {
			continue
		}
		for _, alias := range s.tree.BranchIdentities(id) {
			set[alias] = true
		}
	}
	result := []string{}
	for id := range set {
		result = append(result, id)
	}
	return result
}
func (s *canonicalUsers) ListByBranches(ids []string) ([]*store.User, error) {
	users, err := s.UserStore.ListByBranches(s.identities(ids))
	for i, user := range users {
		users[i] = s.canonical(user)
	}
	return users, err
}
func (s *canonicalUsers) CountByBranches(ids []string) (map[string]int, error) {
	counts, err := s.UserStore.CountByBranches(s.identities(ids))
	if err != nil {
		return nil, err
	}
	result := map[string]int{}
	seen := map[string]bool{}
	for _, id := range ids {
		if id == "" || seen[id] {
			continue
		}
		seen[id] = true
		for _, alias := range s.tree.BranchIdentities(id) {
			result[id] += counts[alias]
		}
		if result[id] == 0 {
			delete(result, id)
		}
	}
	return result, nil
}
func (s *canonicalUsers) Save(user *store.User) error { return s.UserStore.Save(s.canonical(user)) }
