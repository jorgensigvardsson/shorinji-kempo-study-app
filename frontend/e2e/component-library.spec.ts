import { expect, test } from "@playwright/test";

const views = [
    { name: "mobile light", width: 320, height: 800, theme: "light", textSize: "1.4" },
    { name: "mobile dark", width: 320, height: 800, theme: "dark", textSize: "1.4" },
    { name: "desktop light", width: 1280, height: 1000, theme: "light", textSize: "1.1" },
    { name: "desktop dark", width: 1280, height: 1000, theme: "dark", textSize: "1.1" },
] as const;

for (const view of views) {
    test.describe(`Component library: ${view.name}`, () => {
        test.use({
            viewport: { width: view.width, height: view.height },
            colorScheme: view.theme,
            ignoreHTTPSErrors: true,
            serviceWorkers: "block",
        });

        test("previews real interactions without changing account data or calling the backend", async ({ page }) => {
            const errors: string[] = [];
            const backendRequests: string[] = [];
            page.on("pageerror", error => errors.push(error.message));
            page.on("request", request => {
                if (/^\/(auth|api|push)\//.test(new URL(request.url()).pathname)) backendRequests.push(request.url());
            });
            await page.addInitScript(() => {
                localStorage.clear();
                sessionStorage.clear();
                localStorage.setItem("app-data-document", JSON.stringify({ catalogueSentinel: "unchanged" }));
                localStorage.setItem("theme-preference", "system");
                localStorage.setItem("text-size", "1.2");
            });

            await page.goto("/component-library.html");
            await expect(page.getByRole("heading", { level: 1, name: "Komponentbibliotek" })).toBeVisible();
            const storedBefore = await page.evaluate(() => JSON.stringify({ local: { ...localStorage }, session: { ...sessionStorage } }));
            expect(JSON.parse(storedBefore)).toEqual({
                local: {
                    "app-data-document": JSON.stringify({ catalogueSentinel: "unchanged" }),
                    "theme-preference": "system",
                    "text-size": "1.2",
                },
                session: {},
            });

            await page.getByLabel("Tema", { exact: true }).selectOption(view.theme);
            await page.getByLabel("Textstorlek", { exact: true }).selectOption(view.textSize);
            await expect(page.locator("html")).toHaveAttribute("data-bs-theme", view.theme);
            await expect(page.locator("html")).toHaveAttribute("data-text-size", String(Number(view.textSize) * 10));

            const assertFits = async () => {
                expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
            };
            await assertFits();

            const disclosure = page.getByRole("button", { name: "Avsnitt som i Hjälp", exact: true });
            await disclosure.focus();
            await page.keyboard.press("Enter");
            await expect(disclosure).toHaveAttribute("aria-expanded", "true");
            await expect(page.getByText(/^Öppna och stäng med klick/)).toBeVisible();
            await page.keyboard.press("Space");
            await expect(disclosure).toHaveAttribute("aria-expanded", "false");

            const controls = page.locator("#controls");
            const picker = controls.getByRole("button", { name: "Visar Första alternativet" });
            await picker.click();
            const dialog = page.getByRole("dialog", { name: "Välj i en dialog" });
            await expect(dialog).toBeVisible();
            await assertFits();
            await dialog.getByRole("button", { name: "Andra alternativet" }).click();
            await expect(dialog).toBeHidden();
            await expect(controls.getByRole("button", { name: "Visar Andra alternativet" })).toBeFocused();

            await page.getByRole("button", { name: "Lägg till anteckning i det tomma exemplet", exact: true }).click();
            const noteInput = page.getByRole("textbox", { name: "Anteckning i det tomma exemplet", exact: true });
            await expect(noteInput).toBeFocused();
            await noteInput.fill("Min tillfälliga provanteckning");
            await page.locator("#notes").getByRole("button", { name: "Spara", exact: true }).click();
            await expect(page.getByText("Min tillfälliga provanteckning", { exact: true })).toBeVisible();
            await page.getByRole("button", { name: "Redigera anteckning i det tomma exemplet", exact: true }).click();
            await noteInput.fill("Det här ska avbrytas");
            await page.locator("#notes").getByRole("button", { name: "Avbryt", exact: true }).click();
            await expect(page.getByText("Min tillfälliga provanteckning", { exact: true })).toBeVisible();

            await page.locator("#progress").getByRole("button", { name: "Självskattning: Ej bedömd", exact: true }).click();
            const assessment = page.locator("#progress").getByRole("radiogroup", { name: "Självskattning" });
            await expect(assessment).toBeVisible();
            const menuBounds = await assessment.boundingBox();
            expect(menuBounds!.x).toBeGreaterThanOrEqual(0);
            expect(menuBounds!.x + menuBounds!.width).toBeLessThanOrEqual(view.width);
            await assessment.getByRole("radio", { name: "Sitter", exact: true }).click();
            await expect(page.locator("#progress").getByRole("button", { name: "Självskattning: Sitter", exact: true })).toBeVisible();

            const completion = page.getByRole("button", { name: "Prova klarmarkering", exact: true });
            await completion.click();
            await expect(completion).toHaveAttribute("aria-pressed", "true");
            await assertFits();

            const navigation = page.locator("#navigation");
            const back = navigation.getByRole("button", { name: "Tillbaka", exact: true }).first();
            await back.click();
            await navigation.getByRole("link", { name: "Öppna exemplet igen", exact: true }).click();
            await expect(navigation.getByRole("button", { name: "Tillbaka", exact: true })).toHaveCount(2);
            expect(new URL(page.url()).pathname).toBe("/component-library.html");

            await page.locator("#feedback").getByRole("button", { name: "Försök igen", exact: true }).click();
            await expect(page.getByText("Uppdateringen lyckades i exemplet.", { exact: true })).toBeVisible();
            await page.getByRole("button", { name: "Återställ exemplen", exact: true }).click();
            await expect(page.getByText("Min tillfälliga provanteckning", { exact: true })).toHaveCount(0);
            await expect(page.locator("#progress").getByRole("button", { name: "Självskattning: Ej bedömd", exact: true })).toBeVisible();
            await expect(completion).toHaveAttribute("aria-pressed", "false");

            expect(await page.evaluate(() => JSON.stringify({ local: { ...localStorage }, session: { ...sessionStorage } }))).toBe(storedBefore);
            expect(backendRequests).toEqual([]);
            expect(errors).toEqual([]);
            await page.screenshot({ path: test.info().outputPath("catalogue.png"), fullPage: true });
        });
    });
}
