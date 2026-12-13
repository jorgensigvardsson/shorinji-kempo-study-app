import { expect, test } from "@playwright/test";

// Run against the normal login screen, with address verification represented by
// its existing API contract. No preview-only route or account is added to the app.
for (const view of [{ name: "mobile", width: 390, height: 844 }, { name: "narrow", width: 320, height: 800 }, { name: "desktop", width: 1280, height: 900 }, { name: "dark mobile", width: 390, height: 844 }]) {
  test.describe(`Registration: ${view.name}`, () => {
    test.use({ viewport: view, locale: "sv-SE", colorScheme: view.name === "dark mobile" ? "dark" : "light", ignoreHTTPSErrors: true, serviceWorkers: "block" });

    test("searches countries and club fragments and submits a missing club with a country", async ({ page }, testInfo) => {
      const errors: string[] = [];
      page.on("pageerror", e => errors.push(e.message));
      let submitted: unknown;
      await page.route("**/auth/**", route => {
        const path = new URL(route.request().url()).pathname;
        if (path === "/auth/me" || path === "/auth/refresh") return route.fulfill({ status: 401 });
        if (path === "/auth/email/start") return route.fulfill({ json: { action: "new", expiresInSeconds: 600 } });
        if (path === "/auth/email/verify") return route.fulfill({ json: { action: "join_required" } });
        if (path === "/auth/join/context") return route.fulfill({ json: { email: "preview@example.invalid", name: "Klubbprov", provider: "email" } });
        if (path === "/auth/org/branches") return route.fulfill({ json: [] });
        if (path === "/auth/join/request") {
          submitted = route.request().postDataJSON();
          return route.fulfill({ status: 204 });
        }
        return route.fulfill({ status: 204 });
      });
      await page.goto("/?join=1");
      const search = page.getByRole("combobox", { name: "Sök klubb" });
      await expect(search).toBeVisible();
      await expect(page.getByRole("button", { name: "Lägg till din klubb", exact: true })).toBeHidden();
      const footer = page.getByRole("contentinfo");
      const footerBox = await footer.boundingBox();
      expect(footerBox!.y + footerBox!.height).toBeGreaterThanOrEqual(view.height - 24);
      expect(await footer.evaluate(el => {
        const main = document.querySelector("main")!.getBoundingClientRect();
        return el.getBoundingClientRect().top >= main.bottom - 1;
      })).toBe(true);
      const message = page.getByLabel("Meddelande till administratören (frivilligt)");
      await expect(message).toBeVisible();
      const messageBox = await message.boundingBox();
      const searchBox = await search.boundingBox();
      expect(messageBox!.width).toBeCloseTo(searchBox!.width, 0);
      const contrast = await search.evaluate(element => {
        const style = getComputedStyle(element);
        const placeholder = getComputedStyle(element, "::placeholder");
        const luminance = (color: string) => {
          const rgb = color.match(/[\d.]+/g)!.slice(0, 3).map(Number).map(v => {
            v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
          });
          return rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722;
        };
        const ratio = (foreground: string, background: string) => {
          const values = [luminance(foreground), luminance(background)].sort((a, b) => a - b);
          return (values[1] + 0.05) / (values[0] + 0.05);
        };
        const root = getComputedStyle(document.documentElement);
        const surfaces = [style.backgroundColor, root.getPropertyValue("--bs-secondary-bg"), root.getPropertyValue("--bs-tertiary-bg")];
        // Resolve theme tokens to actual RGB before calculating contrast.
        const probe = document.createElement("span"); document.body.appendChild(probe);
        const ratios = surfaces.map(surface => {
          probe.style.color = surface;
          return ratio(placeholder.color, getComputedStyle(probe).color);
        });
        probe.remove();
        return { color: placeholder.color, textColor: style.color, background: style.backgroundColor, ratios, opacity: placeholder.opacity };
      });
      expect(contrast.opacity).toBe("1");
      for (const ratio of contrast.ratios) expect(ratio).toBeGreaterThanOrEqual(4.5);
      expect(contrast.color).not.toBe(contrast.textColor);
      await testInfo.attach("placeholder-contrast", { body: JSON.stringify(contrast), contentType: "application/json" });
      await page.screenshot({ path: testInfo.outputPath("initial-form.png"), fullPage: true });
      await search.fill("sverige");
      await expect(page.getByRole("status")).toHaveText("12 klubbar hittades");
      await expect(page.getByRole("button", { name: "Lägg till din klubb", exact: true })).toBeHidden();
      await expect(page.getByRole("option", { name: "Bromma Sverige", exact: true })).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await page.screenshot({ path: testInfo.outputPath("country-search.png"), fullPage: true });
      await search.press("ArrowDown");
      await expect(page.getByRole("option", { name: "Bromma Sverige", exact: true })).toHaveAttribute("aria-selected", "true");
      await expect(search).toBeFocused();
      const inputBox = await search.boundingBox();
      const listBox = await page.getByRole("listbox").boundingBox();
      expect(listBox!.width).toBeLessThanOrEqual(inputBox!.width);
      await search.press("Escape");
      await expect(page.getByRole("listbox")).toBeHidden();
      await expect(search).toHaveValue("sverige");
      await search.press("ArrowDown");
      await page.getByLabel("Ditt namn", { exact: true }).click();
      await expect(page.getByRole("listbox")).toBeHidden();
      await search.click();
      await expect(page.getByRole("listbox")).toBeVisible();
      await search.press("ArrowDown");
      await search.press("Enter");
      await expect(search).toBeHidden();
      await expect(page.getByText("Bromma", { exact: true })).toBeVisible();
      await expect(page.getByRole("listbox")).toBeHidden();
      expect(submitted).toBeUndefined();
      await page.getByRole("button", { name: "Ändra klubbuppgifter", exact: true }).click();
      await expect(search).toBeFocused();
      await search.fill("japan");
      for (let i = 0; i < 40; i++) await search.press("ArrowDown");
      const activeId = await search.getAttribute("aria-activedescendant");
      expect(activeId).toBeTruthy();
      const active = page.locator(`[id="${activeId}"]`);
      expect(await active.evaluate(el => {
        const row = el.getBoundingClientRect();
        const list = el.parentElement!.getBoundingClientRect();
        return row.top >= list.top - 1 && row.bottom <= list.bottom + 1;
      })).toBe(true);
      await search.fill("sverige göte");
      await expect(page.getByRole("option", { name: "Goteborg Sverige", exact: true })).toBeVisible();
      await page.getByRole("option", { name: "Goteborg Sverige", exact: true }).click();
      await expect(search).toBeHidden();
      await expect(page.getByText("Goteborg", { exact: true })).toBeVisible();
      await page.getByRole("button", { name: "Ändra klubbuppgifter", exact: true }).click();
      await search.fill("sverige ny klubb");
      await page.getByRole("button", { name: "Lägg till din klubb", exact: true }).click();
      const dialog = page.getByRole("dialog", { name: "Lägg till din klubb" });
      await expect(dialog).toBeVisible();
      await expect(dialog.getByLabel("Land", { exact: true })).toHaveValue("SE");
      await page.getByLabel("Klubbens namn").fill("Min nya klubb");
      await page.getByLabel("Ort", { exact: true }).fill("Umeå");
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await page.screenshot({ path: testInfo.outputPath("missing-club.png"), fullPage: true });
      await dialog.getByRole("button", { name: "Avbryt", exact: true }).click();
      await expect(dialog).toBeHidden();
      await expect(search).toHaveValue("sverige ny klubb");
      await page.getByRole("button", { name: "Lägg till din klubb", exact: true }).click();
      await expect(dialog.getByLabel("Klubbens namn")).toHaveValue("Min nya klubb");
      await dialog.getByRole("button", { name: "Använd klubben", exact: true }).click();
      await expect(dialog).toBeHidden();
      await expect(search).toBeHidden();
      await expect(page.getByText("Min nya klubb", { exact: true })).toBeVisible();
      await expect(page.getByText("Umeå · Sverige", { exact: true })).toBeVisible();
      expect(submitted).toBeUndefined();
      await page.getByRole("button", { name: "Ändra klubbuppgifter", exact: true }).click();
      const editDialog = page.getByRole("dialog", { name: "Ändra klubbuppgifter" });
      await expect(editDialog.getByLabel("Klubbens namn")).toHaveValue("Min nya klubb");
      await expect(editDialog.getByLabel("Ort", { exact: true })).toHaveValue("Umeå");
      await expect(editDialog.getByLabel("Land", { exact: true })).toHaveValue("SE");
      await editDialog.getByLabel("Ort", { exact: true }).fill("Luleå");
      await editDialog.getByRole("button", { name: "Använd klubben", exact: true }).click();
      await expect(editDialog).toBeHidden();
      await expect(page.getByText("Luleå · Sverige", { exact: true })).toBeVisible();
      await expect(page.getByRole("button", { name: "Ändra klubbuppgifter", exact: true })).toBeFocused();
      await message.fill("Ett kort meddelande");
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await page.screenshot({ path: testInfo.outputPath("selected-club.png"), fullPage: true });
      await page.getByRole("button", { name: "Skicka ansökan", exact: true }).click();
      await expect(page.getByRole("heading", { name: "Tack för din ansökan!" })).toBeVisible();
      expect(submitted).toMatchObject({ name: "Klubbprov", branchId: "", note: "Ett kort meddelande", proposedBranch: { name: "Min nya klubb", countryCode: "SE", city: "Luleå" } });
      expect(errors).toEqual([]);
    });
  });
}
