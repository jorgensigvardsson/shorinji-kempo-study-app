import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

const getJoinContext = vi.fn();
const listBranches = vi.fn();
const submitJoinRequest = vi.fn();
const withdrawJoinRequest = vi.fn();

vi.mock("./sync/manager", () => ({
  getSyncManager: () => ({ getJoinContext, listBranches, submitJoinRequest, withdrawJoinRequest }),
}));

import { TranslatorImplementation } from "./i18n";
import RegisterBranch from "./RegisterBranch";

// The assertions read the Swedish source text, which is what an empty
// translation table falls back to.
const translator = new TranslatorImplementation({}, "sv");

const show = () => render(
  <RegisterBranch translator={translator} language="sv" onBack={() => {}} />
);

const branches = [
  { id: "goteborg", name: "Göteborg", federationId: "SE", federationName: "Svenska Shorinji Kempoförbundet" },
  { id: "karlstad", name: "Karlstad", federationId: "SE", federationName: "Svenska Shorinji Kempoförbundet" },
  { id: "oslo", name: "Oslo", federationId: "NO", federationName: "Norges Shorinji Kempo Forbund" },
  { id: "tokyo", name: "Tokyo" }, // attached straight to WSKO
];

describe("RegisterBranch", () => {
  beforeEach(() => {
    getJoinContext.mockReset().mockResolvedValue({ email: "hopeful@example.org", name: "Hopeful", provider: "email" });
    listBranches.mockReset().mockResolvedValue(branches);
    submitJoinRequest.mockReset().mockResolvedValue({ ok: true });
    withdrawJoinRequest.mockReset().mockResolvedValue(undefined);
  });

  it("finds Swedish directory entries by localized country name", async () => {
    const user = userEvent.setup();
    show();
    await user.type(await screen.findByLabelText("Sök klubb"), "sverige");
    expect(screen.getByRole("option", { name: "Karlstad Sverige" })).toBeTruthy();
    expect(screen.getByRole("option", { name: "Bromma Sverige" })).toBeTruthy();
    expect(screen.queryByRole("option", { name: /Oslo/ })).toBeNull();
  });

  it("selects with arrows and Enter without submitting the application", async () => {
    const user = userEvent.setup();
    show();
    const input = await screen.findByRole("combobox", { name: "Sök klubb" });
    await user.type(input, "sverige");
    expect(input.getAttribute("aria-expanded")).toBe("true");
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("option", { selected: true }).textContent).toBe("BrommaSverige");
    expect(document.activeElement).toBe(input);
    await user.keyboard("{ArrowDown}{ArrowUp}{Enter}");
    expect(screen.queryByRole("combobox", { name: "Sök klubb" })).toBeNull();
    expect(screen.getByText("Bromma")).toBeTruthy();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Ändra klubbuppgifter" }));
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(submitJoinRequest).not.toHaveBeenCalled();
    expect((screen.getByRole("button", { name: "Skicka ansökan" }) as HTMLButtonElement).disabled).toBe(false);
  });

  it("closes on Escape, Tab and outside clicks while preserving the query", async () => {
    const user = userEvent.setup();
    show();
    const input = await screen.findByRole("combobox", { name: "Sök klubb" });
    await user.type(input, "sverige");
    await user.keyboard("{ArrowUp}");
    expect(screen.getByRole("option", { selected: true }).textContent).toBe("VisbySverige");
    await user.keyboard("{Escape}");
    expect((input as HTMLInputElement).value).toBe("sverige");
    expect(screen.queryByRole("listbox")).toBeNull();
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("listbox")).toBeTruthy();
    await user.click(screen.getByLabelText("Ditt namn"));
    expect(screen.queryByRole("listbox")).toBeNull();
    await user.click(input);
    expect(screen.getByRole("listbox")).toBeTruthy();
    await user.tab();
    expect(screen.queryByRole("listbox")).toBeNull();
    expect((input as HTMLInputElement).value).toBe("sverige");
  });

  it("offers adding a club only after a search without results", async () => {
    const user = userEvent.setup();
    show();
    const search = await screen.findByLabelText("Sök klubb");
    expect(screen.queryByRole("button", { name: "Lägg till din klubb" })).toBeNull();
    await user.type(search, "sverige");
    expect(screen.queryByRole("button", { name: "Lägg till din klubb" })).toBeNull();
    await user.type(search, " ny klubb");
    expect(screen.getByRole("button", { name: "Lägg till din klubb" })).toBeTruthy();
    await user.clear(search);
    expect(screen.queryByRole("button", { name: "Lägg till din klubb" })).toBeNull();
  });

  it("prefills the name the address was verified under", async () => {
    show();
    expect((await screen.findByLabelText("Ditt namn") as HTMLInputElement).value).toBe("Hopeful");
  });

  it("sends the branch, name and note, then shows the request as pending", async () => {
    const user = userEvent.setup();
    show();

    await user.type(await screen.findByLabelText("Sök klubb"), "karlstad");
    await user.click(screen.getByRole("option", { name: "Karlstad Sverige Finns redan i appen" }));
    await user.type(screen.getByLabelText(/Meddelande till administratören/), "Tränar på tisdagar");
    await user.click(screen.getByRole("button", { name: "Skicka ansökan" }));

    await waitFor(() => expect(submitJoinRequest).toHaveBeenCalledWith(
      "karlstad", "Hopeful", "Tränar på tisdagar", "sv"));
    expect(await screen.findByText("Din ansökan är mottagen")).toBeTruthy();
    expect(screen.getByText("hopeful@example.org")).toBeTruthy();
    expect(screen.getByText("Karlstad")).toBeTruthy();
    expect(screen.getByText(/Du kan stänga sidan nu/)).toBeTruthy();
    expect(screen.getByRole("list", { name: "Steg för att skapa konto" }).querySelector('[aria-current="step"]')?.textContent).toBe("Invänta godkännande");
  });

  it("asks for a fresh verification before withdrawing a just-submitted request", async () => {
    const onBack = vi.fn();
    const user = userEvent.setup();
    render(<RegisterBranch translator={translator} language="sv" onBack={onBack} />);
    await user.type(await screen.findByLabelText("Sök klubb"), "karlstad");
    await user.click(screen.getByRole("option", { name: "Karlstad Sverige Finns redan i appen" }));
    await user.click(screen.getByRole("button", { name: "Skicka ansökan" }));
    await user.click(await screen.findByRole("button", { name: "Bekräfta mejladress för att återkalla" }));
    expect(onBack).toHaveBeenCalledOnce();
    expect(withdrawJoinRequest).not.toHaveBeenCalled();
  });

  it("cannot be submitted without a branch", async () => {
    show();
    await screen.findByLabelText("Sök klubb");
    expect((screen.getByRole("button", { name: "Skicka ansökan" }) as HTMLButtonElement).disabled).toBe(true);
  });

  // A returning applicant lands on their request rather than on an empty form
  // that would only tell them they already have one.
  it("opens on the pending request when there already is one", async () => {
    getJoinContext.mockResolvedValue({
      email: "hopeful@example.org", name: "Hopeful", provider: "email",
      pending: { branchId: "karlstad", branchName: "Karlstad", createdAt: "2026-08-26T00:00:00Z" },
    });
    show();

    expect(await screen.findByText("Din ansökan är mottagen")).toBeTruthy();
    expect(screen.queryByLabelText("Sök klubb")).toBeNull();
  });

  it("withdraws a pending request and returns to the form", async () => {
    const user = userEvent.setup();
    getJoinContext.mockResolvedValue({
      email: "hopeful@example.org", name: "Hopeful", provider: "email",
      pending: { branchId: "karlstad", branchName: "Karlstad", createdAt: "2026-08-26T00:00:00Z" },
    });
    show();

    await user.click(await screen.findByRole("button", { name: "Återkalla ansökan" }));
    await waitFor(() => expect(withdrawJoinRequest).toHaveBeenCalled());
    expect(await screen.findByLabelText("Sök klubb")).toBeTruthy();
  });

  // An expired ticket is not an error the visitor can fix on this screen: the
  // remedy is to verify the address again.
  it("sends the visitor back when there is no ticket", async () => {
    getJoinContext.mockResolvedValue(null);
    show();

    expect(await screen.findByText(/Bekräfta din mejladress igen/)).toBeTruthy();
    expect(screen.queryByLabelText("Sök klubb")).toBeNull();
  });

  it("says so when the address already has an account", async () => {
    const user = userEvent.setup();
    submitJoinRequest.mockResolvedValue({ ok: false, reason: "account_exists" });
    show();

    await user.type(await screen.findByLabelText("Sök klubb"), "karlstad");
    await user.click(screen.getByRole("option", { name: "Karlstad Sverige Finns redan i appen" }));
    await user.click(screen.getByRole("button", { name: "Skicka ansökan" }));

    expect(await screen.findByText(/Logga in i stället/)).toBeTruthy();
  });
});


describe("directory and missing club applications", () => {
  beforeEach(() => {
    getJoinContext.mockReset().mockResolvedValue({ email: "new@example.org", name: "New Person", provider: "email" });
    listBranches.mockReset().mockResolvedValue(branches);
    submitJoinRequest.mockReset().mockResolvedValue({ ok: true });
  });

  it("sends an unverified directory selection for review, preserving its source id", async () => {
    const user = userEvent.setup();
    show();
    await user.type(await screen.findByLabelText("Sök klubb"), "sverige bromma");
    await user.click(screen.getByRole("option", { name: "Bromma Sverige" }));
    await user.click(screen.getByRole("button", { name: "Skicka ansökan" }));
    expect(submitJoinRequest).toHaveBeenCalledWith("", "New Person", "", "sv", {
      name: "Bromma", countryCode: "SE", city: "", directoryId: "fe1b5b5a-987c-5af6-9c4b-3fb2620b6972",
    });
    expect(await screen.findByText("Din ansökan är mottagen")).toBeTruthy();
  });

  it("prefills the searched country but requires a name and town for a missing club", async () => {
    const user = userEvent.setup();
    show();
    await user.type(await screen.findByLabelText("Sök klubb"), "sverige ny klubb");
    await user.click(screen.getByRole("button", { name: "Lägg till din klubb" }));
    expect((screen.getByLabelText("Land") as HTMLSelectElement).value).toBe("SE");
    await user.type(screen.getByLabelText("Klubbens namn"), "Min nya klubb");
    expect((screen.getByRole("button", { name: "Använd klubben" }) as HTMLButtonElement).disabled).toBe(true);
    await user.type(screen.getByLabelText("Ort"), "Umeå");
    await user.selectOptions(screen.getByLabelText("Land"), "NO");
    await user.click(screen.getByRole("button", { name: "Använd klubben" }));
    expect(submitJoinRequest).not.toHaveBeenCalled();
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(screen.queryByRole("combobox", { name: "Sök klubb" })).toBeNull();
    expect(screen.getByText("Min nya klubb")).toBeTruthy();
    expect(screen.getByText("Umeå · Norge")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Ändra klubbuppgifter" }));
    expect((screen.getByLabelText("Klubbens namn") as HTMLInputElement).value).toBe("Min nya klubb");
    expect((screen.getByLabelText("Ort") as HTMLInputElement).value).toBe("Umeå");
    expect((screen.getByLabelText("Land") as HTMLSelectElement).value).toBe("NO");
    await user.clear(screen.getByLabelText("Ort"));
    await user.type(screen.getByLabelText("Ort"), "Oslo");
    await user.click(screen.getByRole("button", { name: "Använd klubben" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(screen.getByText("Oslo · Norge")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Skicka ansökan" }));
    expect(submitJoinRequest).toHaveBeenCalledWith("", "New Person", "", "sv", {
      name: "Min nya klubb", countryCode: "NO", city: "Oslo",
    });
  });

  it("does not assume a country for a missing club without a country-specific search", async () => {
    const user = userEvent.setup();
    show();
    await user.type(await screen.findByLabelText("Sök klubb"), "Unknown club");
    await user.click(screen.getByRole("button", { name: "Lägg till din klubb" }));
    expect((screen.getByLabelText("Land") as HTMLSelectElement).value).toBe("");
    await user.type(screen.getByLabelText("Klubbens namn"), "New club");
    await user.type(screen.getByLabelText("Ort"), "New town");
    expect((screen.getByRole("button", { name: "Använd klubben" }) as HTMLButtonElement).disabled).toBe(true);
  });
});


it("keeps the club search and draft when the missing-club dialog is cancelled", async () => {
  getJoinContext.mockReset().mockResolvedValue({ email: "draft@example.org", name: "Draft Person", provider: "email" });
  listBranches.mockReset().mockResolvedValue(branches);
  submitJoinRequest.mockReset().mockResolvedValue({ ok: true });
  const user = userEvent.setup();
  show();
  const search = await screen.findByLabelText("Sök klubb");
  expect(screen.queryByText("Skriv för att hitta din klubb.")).toBeNull();
  expect(screen.queryByText("Sök brett på ett land eller skriv en del av klubbens namn.")).toBeNull();
  await user.type(search, "sverige ny klubb");
  await user.click(screen.getByRole("button", { name: "Lägg till din klubb" }));
  expect(await screen.findByRole("dialog", { name: "Lägg till din klubb" })).toBeTruthy();
  await user.type(screen.getByLabelText("Klubbens namn"), "Draft club");
  await user.click(screen.getByRole("button", { name: "Avbryt" }));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  expect((search as HTMLInputElement).value).toBe("sverige ny klubb");
  expect(screen.queryByRole("option")).toBeNull();
  await user.click(screen.getByRole("button", { name: "Lägg till din klubb" }));
  expect((screen.getByLabelText("Klubbens namn") as HTMLInputElement).value).toBe("Draft club");
  expect(submitJoinRequest).not.toHaveBeenCalled();
});
