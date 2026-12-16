import { expect, test } from "@playwright/test";
import { CURRENT_VERSION } from "../src/changelog-entries";

for (const view of [{ name: "mobile", width: 390, height: 844 }, { name: "desktop", width: 1280, height: 1000 }]) {
  test.describe(`Independent club review: ${view.name}`, () => {
    test.use({ viewport: view, locale: "sv-SE", ignoreHTTPSErrors: true, serviceWorkers: "block" });

    test("approves a person, then reviews their club separately", async ({ page }, testInfo) => {
      const userInfo = { id: "00000000-0000-4000-8000-000000000004", email: "admin@example.invalid",
        displayName: "Admin", branchId: "karlstad", roles: ["admin"], linkedIdentities: {}, language: "sv" };
      await page.addInitScript(({ user, version }) => {
        localStorage.setItem("sync-provider", "backend");
        localStorage.setItem("sync-backend-user", JSON.stringify(user));
        localStorage.setItem("notifications-prompt-dismissed", "true");
        localStorage.setItem("lastSeenVersion", version);
      }, { user: userInfo, version: CURRENT_VERSION });

      const proposal = { name: "Ny klubb", countryCode: "SE", city: "Umeå" };
      let approved = false;
      let approval: unknown;
      let reviewed = false;
      let savedReview: unknown;
      await page.route("**/auth/**", route => {
        const path = new URL(route.request().url()).pathname;
        if (path === "/auth/me") return route.fulfill({ json: userInfo });
        if (path === "/auth/admin/requests") return route.fulfill({ json: approved ? [] : [{
          email: "new@example.invalid", name: "Ny person", branchId: "", branchName: "Ny klubb", proposedBranch: proposal, clubUnresolved: true,
          createdAt: "2026-12-04T00:00:00Z",
        }] });
        if (path === "/auth/admin/transfers") return route.fulfill({ json: [] });
        if (path === "/auth/admin/club-reviews") return route.fulfill({ json: approved && !reviewed ? [{
          id: "pending-club", kind: "new", federationId: "", memberCount: 1, proposal,
        }] : [] });
        if (path.endsWith("/approve")) { approval = route.request().postDataJSON(); approved = true; return route.fulfill({ status: 204 }); }
        if (path === "/auth/admin/club-reviews/pending-club/resolve") {
          savedReview = route.request().postDataJSON(); reviewed = true;
          return route.fulfill({ status: 204 });
        }
        if (path === "/auth/org/branches") return route.fulfill({ json: [
          { id: "karlstad", name: "Karlstad", federationId: "SE", federationName: "Svenska Shorinji Kempoförbundet" },
          { id: "pending-club", name: "Ny klubb", countryCode: "SE", reviewPending: true },
        ] });
        if (path === "/auth/admin/org") return route.fulfill({ json: {
          federations: [{ id: "SE", name: "Svenska Shorinji Kempoförbundet", branches: [] }], wskoBranches: [],
        } });
        return route.fulfill({ status: 204 });
      });
      await page.route("**/api/**", route => route.fulfill({ status: route.request().method() === "GET" ? 404 : 204 }));
      await page.route("**/push/**", route => route.fulfill({ status: 204 }));
      await page.goto("/admin/requests");
      await expect(page.getByText("Ny person", { exact: true })).toBeVisible();
      await expect(page.getByRole("heading", { name: "Klubbar att granska" })).toBeHidden();
      // The directory lacks the club, so approving waits for an answer.
      const approve = page.getByRole("button", { name: "Godkänn", exact: true });
      await expect(page.getByText("Klubben finns inte i klubbregistret")).toBeVisible();
      await expect(approve).toBeDisabled();
      await page.getByLabel("Sök klubb").fill("sverige visby");
      await expect(page.getByRole("button", { name: /^Visby/ })).toBeVisible();
      await page.screenshot({ path: testInfo.outputPath("unknown-club.png"), fullPage: true });
      await page.getByRole("button", { name: "Skapa ny klubb" }).click();
      await page.getByLabel("Tillhörighet").selectOption("SE");
      await expect(approve).toBeEnabled();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await page.screenshot({ path: testInfo.outputPath("new-club.png"), fullPage: true });
      await page.getByRole("button", { name: "Tillbaka till klubbsökningen" }).click();
      await page.getByLabel("Sök klubb").fill("sverige visby");
      await page.getByRole("button", { name: /^Visby/ }).click();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await approve.click();
      await expect(page.getByText("Ny person", { exact: true })).toBeHidden();
      expect(approval).toEqual({ directoryId: "c691c1d7-db94-599f-963a-0d1d8c519051" });
      const reviews = page.getByRole("region", { name: "Klubbar att granska" });
      await expect(reviews).toBeVisible();
      await expect(reviews.getByText("Personerna kan redan använda appen. Klubbuppgifterna granskas separat.")).toBeVisible();
      await reviews.getByLabel("Klubbval").selectOption("existing");
      await reviews.getByLabel("Klubb", { exact: true }).selectOption("karlstad");
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await page.screenshot({ path: testInfo.outputPath("independent-club-review.png"), fullPage: true });
      await reviews.getByRole("button", { name: "Spara klubbuppgifter" }).click();
      await expect(page.getByText("Inga ansökningar väntar.")).toBeVisible();
      expect(savedReview).toEqual({ branchId: "karlstad" });
    });
  });
}
