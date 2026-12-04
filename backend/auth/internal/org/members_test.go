package org

import (
	"reflect"
	"testing"

	"github.com/jorgensigvardsson/shorinji-kempo-study-app/backend/auth/internal/authz"
	"github.com/jorgensigvardsson/shorinji-kempo-study-app/backend/auth/internal/store"
)

func TestCanonicalUsers_PreservesRecordsAndResolvesMergedMembership(t *testing.T) {
	tree, _ := seeded(t)
	source := branch("original-id", "Original club", "")
	if err := tree.Save(source); err != nil {
		t.Fatal(err)
	}
	raw := store.NewFileUserStore(t.TempDir())
	member := &store.User{ID: "stable-user-id", Email: "member@example.org", DisplayName: "Member", BranchID: source.ID,
		LinkedIdentities: map[string]store.LinkedIdentity{"email": {Sub: "member@example.org", Email: "member@example.org"}}}
	if err := raw.Save(member); err != nil {
		t.Fatal(err)
	}
	if err := raw.Save(&store.User{ID: "legacy", Email: "legacy@example.org"}); err != nil {
		t.Fatal(err)
	}
	before, _ := raw.FindByID(member.ID)
	source.MergedInto = "karlstad"
	if err := tree.Save(source); err != nil {
		t.Fatal(err)
	}
	members := CanonicalUsers(raw, tree)
	after, err := members.FindByID(member.ID)
	if err != nil || after.ID != member.ID || after.BranchID != "karlstad" {
		t.Fatalf("resolved member: %+v %v", after, err)
	}
	stored, _ := raw.FindByID(member.ID)
	if !reflect.DeepEqual(before, stored) {
		t.Fatal("club review rewrote the stored user record")
	}
	listed, err := members.ListByBranches([]string{"karlstad"})
	if err != nil || len(listed) != 1 || listed[0].ID != member.ID {
		t.Fatalf("scoped members: %+v %v", listed, err)
	}
	counts, err := members.CountByBranches([]string{"karlstad", "karlstad", ""})
	if err != nil || counts["karlstad"] != 1 || counts[""] != 0 {
		t.Fatalf("counts: %v %v", counts, err)
	}
	if !authz.Covers([]string{authz.BranchAdmin("karlstad")}, authz.Branch(source.ID), tree) {
		t.Fatal("canonical scope did not cover retained identity")
	}
	// A previously issued token for the source must not gain the target's scope.
	if authz.Covers([]string{authz.BranchAdmin(source.ID)}, authz.Branch("karlstad"), tree) {
		t.Fatal("old source role expanded to the target")
	}
	if authz.Covers([]string{authz.BranchAdmin("oslo")}, authz.Branch(source.ID), tree) {
		t.Fatal("unrelated branch gained authority")
	}
	if !authz.Covers([]string{authz.FederationAdmin("SE")}, authz.Branch(source.ID), tree) {
		t.Fatal("federation lost the merged member")
	}
}

func TestTree_AliasCyclesFailClosedAndMetadataIsCopied(t *testing.T) {
	tree, _ := seeded(t)
	first := branch("a", "A", "")
	first.MergedInto = "b"
	second := branch("b", "B", "")
	second.MergedInto = "a"
	tree.Save(first)
	tree.Save(second)
	if _, ok := tree.Branch("a"); ok {
		t.Fatal("cyclic aliases resolved to a club")
	}
	if authz.Covers([]string{authz.FederationAdmin("SE")}, authz.Branch("a"), tree) {
		t.Fatal("invalid alias inherited federation authority")
	}
	node, _ := tree.Branch("karlstad")
	node.DirectoryAliases = []string{"directory-a"}
	node.ProposedCorrection = &store.BranchProposal{Name: "Proposal", CountryCode: "SE"}
	tree.Save(&node)
	copy, _ := tree.Node("karlstad")
	copy.DirectoryAliases[0] = "mutated"
	copy.ProposedCorrection.Name = "mutated"
	original, _ := tree.Node("karlstad")
	if original.DirectoryAliases[0] != "directory-a" || original.ProposedCorrection.Name != "Proposal" {
		t.Fatal("metadata escaped the tree's copy boundary")
	}
}
