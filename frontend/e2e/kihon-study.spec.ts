import { expect, test } from "@playwright/test";
import { CURRENT_VERSION } from "../src/changelog-entries";
import { createDefaultAppDataDocument } from "../src/persistence/schema";
import kihon from "../src/assets/kihon.json" with { type: "json" };

const views = [
    { name: "mobile", width: 390, height: 844, language: "sv", theme: "light", textSize: 1.1 },
    { name: "narrow mobile, large Japanese text", width: 320, height: 800, language: "ja", theme: "dark", textSize: 1.4 },
    { name: "narrow mobile, large Turkish text", width: 320, height: 800, language: "tr", theme: "light", textSize: 1.4 },
    { name: "narrow mobile, large Spanish text", width: 320, height: 800, language: "es", theme: "dark", textSize: 1.4 },
    { name: "narrow mobile, large French text", width: 320, height: 800, language: "fr", theme: "dark", textSize: 1.4 },
    { name: "narrow mobile, large Finnish text", width: 320, height: 800, language: "fi", theme: "dark", textSize: 1.4 },
    { name: "desktop", width: 1280, height: 1000, language: "en", theme: "light", textSize: 1.1 },
] as const;

interface SourceNode { kind: string; children?: SourceNode[]; }
function countTechniques(nodes: SourceNode[]): number {
    return nodes.reduce((total, node) => total + (node.kind === "technique" ? 1
        : countTechniques(node.children ?? [])), 0);
}

for (const view of views) {
    test.describe(`Kihon reader: ${view.name}`, () => {
        test.use({
            viewport: { width: view.width, height: view.height }, colorScheme: view.theme,
            isMobile: view.width < 500, hasTouch: view.width < 500,
            ignoreHTTPSErrors: true, serviceWorkers: "block",
        });

        test("keeps open reading, contextual search and old links usable", async ({ page }, testInfo) => {
            const errors: string[] = [];
            page.on("pageerror", error => errors.push(error.message));
            const user = {
                id: "00000000-0000-4000-8000-000000000008", email: "kihon@example.invalid",
                displayName: "Kihon preview", branchId: "preview", roles: [], language: view.language,
                linkedIdentities: { email: { email: "kihon@example.invalid" } },
            };
            let document = createDefaultAppDataDocument();
            document.data.language = view.language;
            await page.addInitScript(({ user, document, view, version }) => {
                localStorage.setItem("sync-provider", "backend");
                localStorage.setItem("sync-backend-user", JSON.stringify(user));
                localStorage.setItem("app-data-document", JSON.stringify(document));
                localStorage.setItem("theme-preference", view.theme);
                localStorage.setItem("text-size", JSON.stringify(view.textSize));
                localStorage.setItem("lastSeenVersion", version);
                localStorage.setItem("notifications-prompt-dismissed", "true");
            }, { user, document, view, version: CURRENT_VERSION });
            await page.route("**/auth/**", route => new URL(route.request().url()).pathname === "/auth/me"
                ? route.fulfill({ json: user }) : route.fulfill({ status: 204 }));
            await page.route("**/api/**", route => {
                if (route.request().method() === "PUT") document = route.request().postDataJSON();
                return route.fulfill({ json: document, headers: { ETag: '"kihon-preview"' } });
            });
            await page.route("**/push/**", route => route.fulfill({ status: 204 }));

            await page.goto("/theory/deepening/movements");
            const search = page.locator(".study-topic input[type=search]");
            await expect(search).toBeVisible({ timeout: 30_000 });
            await expect(page.locator(".study-topic details")).toHaveCount(0);
            const techniques = page.locator('[id^="study-node-"].vocabulary-entry');
            await expect(techniques).toHaveCount(countTechniques(kihon));
            await page.evaluate(() => document.fonts.ready);
            const widths = await techniques.evaluateAll(rows => rows.map(row => row.getBoundingClientRect().width));
            expect(Math.max(...widths) - Math.min(...widths)).toBeLessThanOrEqual(1);
            expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
            const overflow = await page.locator(".study-topic").evaluate(element => {
                const width = document.documentElement.clientWidth;
                return [...element.querySelectorAll("header, .vocabulary-entry")].filter(row => {
                    const box = row.getBoundingClientRect();
                    return box.width > 0 && (box.left < -1 || box.right > width + 1 || row.scrollWidth > row.clientWidth + 1);
                }).map(row => row.textContent?.slice(0, 100));
            });
            expect(overflow).toEqual([]);
            await search.fill("byakuren gassho");
            await expect(page.locator('[id="study-node-gassh%C5%8D%20gamae"]')).toBeVisible();
            await expect(page.locator(".study-topic .vocabulary-entry")).toHaveCount(1);
            await search.fill("zzzz-no-match");
            await expect(page.locator(".study-topic .vocabulary-entry")).toHaveCount(0);
            await search.fill("");
            await expect(techniques).toHaveCount(countTechniques(kihon));
            await page.goto("/theory/deepening/movements?node=j%C5%8Ddan+choku+zuki");
            const target = page.locator('[id="study-node-j%C5%8Ddan%20choku%20zuki"]');
            await expect(target).toBeVisible();
            await expect(target).toHaveClass(/study-target/);
            await page.screenshot({ path: testInfo.outputPath("reading.png") });

            await page.goto("/theory/deepening/body-tools?section=fist");
            await expect(page).toHaveURL(/\/theory\/deepening\/movements\?section=fist/);
            await expect(page.locator('[data-word-id="459"]')).toBeVisible();
            expect(errors).toEqual([]);
        });
    });
}
