import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

const listBranches = vi.fn();
const adminOrgTree = vi.fn();
const adminRenameFederation = vi.fn();
const adminCreateBranch = vi.fn();
const adminListOrgAdmins = vi.fn();
let roles: string[] | null = null; // null: nobody signed in

vi.mock("./sync/manager", () => ({
  getSyncManager: () => ({
    listBranches, adminOrgTree, adminRenameFederation, adminCreateBranch, adminListOrgAdmins,
    getBackendUserInfo: () => (roles === null ? null : { roles }),
  }),
}));

import AdminFederation from "./AdminFederation";
import { AdminRequestError } from "./sync/backend";

const SE = "Svenska Shorinji Kempoförbundet";
const publicBranches = [
  { id: "b-karlstad", name: "Karlstad", federationId: "SE", federationName: SE },
  { id: "b-goteborg", name: "Göteborg", federationId: "SE", federationName: SE },
  { id: "b-oslo", name: "Oslo", federationId: "NO", federationName: "Norges Shorinji Kempo Forbund" },
];

const renderAt = (id = "SE") =>
  render(
    <MemoryRouter initialEntries={[`/admin/federations/${id}`]}>
      <Routes>
        <Route path="/admin/federations/:id" element={<AdminFederation />} />
        <Route path="/admin/branches/:id/members" element={<p>members page</p>} />
      </Routes>
    </MemoryRouter>);

describe("AdminFederation", () => {
  beforeEach(() => {
    roles = null;
    listBranches.mockReset().mockResolvedValue(publicBranches);
    adminOrgTree.mockReset().mockResolvedValue({
      federations: [{ id: "SE", name: SE, branches: [{ id: "b-karlstad", name: "Karlstad" }, { id: "b-goteborg", name: "Göteborg" }] }],
      wskoBranches: [],
    });
    adminRenameFederation.mockReset().mockResolvedValue(undefined);
    adminCreateBranch.mockReset().mockResolvedValue("b-new");
    adminListOrgAdmins.mockReset().mockResolvedValue([]);
  });

  it("names the federation and lists its branches, and only its own", async () => {
    renderAt();
    expect(await screen.findByRole("heading", { name: SE })).toBeTruthy();
    expect(screen.getByText("Karlstad")).toBeTruthy();
    expect(screen.getByText("Göteborg")).toBeTruthy();
    expect(screen.queryByText("Oslo")).toBeNull();
  });

  it("lists the federation's administrators to one of them", async () => {
    roles = ["federation_admin:SE"];
    adminListOrgAdmins.mockResolvedValue([
      { name: "", email: "invited@example.org" },
      { id: "u1", name: "Ann Ask", email: "ann@example.org" },
    ]);
    renderAt();
    expect((await screen.findByRole("link", { name: "Ann Ask" })).getAttribute("href")).toBe("/admin/users/u1");
    expect(screen.getByRole("link", { name: "ann@example.org" }).getAttribute("href")).toBe("mailto:ann@example.org");
    expect(screen.getByText("invited@example.org")).toBeTruthy();
    expect(adminListOrgAdmins).toHaveBeenCalledWith("SE");
  });

  // The page is for anybody; names and addresses are not.
  it.each([[null], [["branch_admin:b-karlstad"]], [["federation_admin:NO"]]])("does not ask for the administrators as %j", async held => {
    roles = held;
    renderAt();
    await screen.findByText("Karlstad");
    expect(screen.queryByText("Förbundsadministratörer")).toBeNull();
    expect(adminListOrgAdmins).not.toHaveBeenCalled();
  });

  it("says so when the administrators cannot be loaded", async () => {
    roles = ["federation_admin:SE"];
    adminListOrgAdmins.mockRejectedValue(new AdminRequestError(500));
    renderAt();
    expect(await screen.findByText("Kunde inte hämta administratörerna.")).toBeTruthy();
  });

  // As public as the organization overview, and just as read-only for
  // somebody with no say over it.
  it("offers nothing to change, and no branch to open, to somebody without a role", async () => {
    renderAt();
    await screen.findByText("Karlstad");
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.queryByRole("link", { name: "Karlstad" })).toBeNull();
  });

  // A branch admin sees their federation like anybody does and may open their
  // own branch, but changing the federation is a federation-level act.
  it("lets a branch admin open their branch but not change the federation", async () => {
    roles = ["branch_admin:b-karlstad"];
    renderAt();
    await screen.findByText("Karlstad");
    expect(screen.getByRole("link", { name: "Karlstad" }).getAttribute("href")).toBe("/admin/branches/b-karlstad/members");
    expect(screen.queryByRole("link", { name: "Göteborg" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Byt namn" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Ny klubb" })).toBeNull();
  });

  it("renames the federation for its admin", async () => {
    roles = ["federation_admin:SE"];
    const user = userEvent.setup();
    renderAt();

    await user.click(await screen.findByRole("button", { name: "Byt namn" }));
    const field = screen.getByLabelText("Namn");
    expect((field as HTMLInputElement).value).toBe(SE);
    await user.clear(field);
    await user.type(field, "Svenska Shorinji Kempo Förbundet");
    await user.click(screen.getByRole("button", { name: "Spara" }));

    await waitFor(() => expect(adminRenameFederation).toHaveBeenCalledWith("SE", "Svenska Shorinji Kempo Förbundet"));
    // Reloaded rather than patched: the public list is asked again.
    await waitFor(() => expect(listBranches).toHaveBeenCalledTimes(2));
  });

  // A new branch has nobody in it yet, and its own page is where they are added.
  it("adds a branch to this federation and opens it", async () => {
    roles = ["federation_admin:SE"];
    const user = userEvent.setup();
    renderAt();

    await user.click(await screen.findByRole("button", { name: "Ny klubb" }));
    await user.type(await screen.findByLabelText("Sök klubb"), "skovde");
    await user.click(await screen.findByRole("button", { name: /Skovde/ }));
    const name = screen.getByLabelText("Klubbens namn");
    await user.clear(name); await user.type(name, "Skövde");
    await user.click(screen.getByRole("button", { name: "Lägg till" }));

    expect(adminCreateBranch).toHaveBeenCalledWith("Skövde", { directoryId: "128cbb7a-d272-5ec2-a0f6-1012bc2eac2b" }, "SE");
    expect(await screen.findByText("members page")).toBeTruthy();
  });

  // A branch that is not tied to the directory is one the next applicant gets a
  // second copy of, so a name alone is not enough to create one.
  it("offers only this country's clubs, and none the app already has", async () => {
    roles = ["federation_admin:SE"];
    listBranches.mockResolvedValue([{ ...publicBranches[0], directoryId: "2224c83d-2e97-5f8a-a320-a34a8f6803e7" }, ...publicBranches.slice(1)]);
    const user = userEvent.setup();
    renderAt();

    await user.click(await screen.findByRole("button", { name: "Ny klubb" }));
    const search = await screen.findByLabelText("Sök klubb");
    expect(screen.queryByLabelText("Klubbens namn")).toBeNull();
    expect((screen.getByRole("button", { name: "Lägg till" }) as HTMLButtonElement).disabled).toBe(true);

    await user.type(search, "kvarnbergsskolan");
    expect((await screen.findByRole("button", { name: /Finns redan i appen/ }) as HTMLButtonElement).disabled).toBe(true);
    await user.clear(search); await user.type(search, "brisbane");
    expect(await screen.findByText(/Ingen klubb hittades/)).toBeTruthy();
  });

  it("creates a club the directory lacks from its name and town", async () => {
    roles = ["federation_admin:SE"];
    const user = userEvent.setup();
    renderAt();

    await user.click(await screen.findByRole("button", { name: "Ny klubb" }));
    await user.click(await screen.findByRole("button", { name: "Klubben finns inte i registret" }));
    const add = screen.getByRole("button", { name: "Lägg till" }) as HTMLButtonElement;
    await user.type(screen.getByLabelText("Klubbens namn"), " Nystad ");
    expect(add.disabled).toBe(true);
    await user.type(screen.getByLabelText("Ort"), "Nystad");
    // The page is the federation's, so there is no placement to choose.
    expect(screen.queryByLabelText("Tillhörighet")).toBeNull();
    await user.click(add);

    expect(adminCreateBranch).toHaveBeenCalledWith("Nystad", { countryCode: "SE", city: "Nystad" }, "SE");
  });

  it("says so plainly when the server refuses", async () => {
    roles = ["federation_admin:SE"];
    adminCreateBranch.mockRejectedValue(new AdminRequestError(403));
    const user = userEvent.setup();
    renderAt();

    await user.click(await screen.findByRole("button", { name: "Ny klubb" }));
    await user.type(await screen.findByLabelText("Sök klubb"), "skovde");
    await user.click(await screen.findByRole("button", { name: /Skovde/ }));
    const name = screen.getByLabelText("Klubbens namn");
    await user.clear(name); await user.type(name, "Skövde");
    await user.click(screen.getByRole("button", { name: "Lägg till" }));

    expect(await screen.findByText("Du har inte behörighet att göra det.")).toBeTruthy();
  });

  // A federation with no branch is not in the public list, so only somebody
  // covering it finds it here; for anybody else it is not there.
  it("shows an empty federation to its admin", async () => {
    roles = ["federation_admin:NO"];
    adminOrgTree.mockResolvedValue({ federations: [{ id: "DK", name: "Dansk Shorinji Kempo Forbund", branches: [] }], wskoBranches: [] });
    renderAt("DK");
    expect(await screen.findByText("Inga klubbar här.")).toBeTruthy();
  });

  it("treats a federation it cannot find as one that is not there", async () => {
    renderAt("XX");
    expect(await screen.findByText("Det här förbundet finns inte, eller så har du inte behörighet till det.")).toBeTruthy();
  });
});
