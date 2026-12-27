import { expect, test } from "@playwright/test";
import { CURRENT_VERSION } from "../src/changelog-entries";
import { createDefaultAppDataDocument } from "../src/persistence/schema";
import kihon from "../src/assets/kihon.json" with { type: "json" };

const views = [
    { name: "mobile", width: 390, height: 844, language: "sv", theme: "light", textSize: 1.1 },
    { name: "narrow mobile, large Japanese text", width: 320, height: 800, language: "ja", theme: "dark", textSize: 1.4 },
    { name: "narrow mobile, large Turkish text", width: 320, height: 800, language: "tr", theme: "light", textSize: 1.4 },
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

        test("keeps independent chapters, nested links and the fully expanded source usable", async ({ page }, testInfo) => {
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
            const chapters = page.locator(".study-chapter");
            await expect(chapters).toHaveCount(3);
            for (const chapter of await chapters.all()) await expect(chapter).not.toHaveAttribute("open");
            await expect(chapters.nth(1).locator(":scope > summary .study-secondary")).toBeVisible();
            await expect(chapters.nth(2).locator(":scope > summary .study-secondary")).toBeVisible();
            await page.screenshot({ path: testInfo.outputPath("collapsed.png"), fullPage: true });

            // Mouse and keyboard toggles both leave other chapters open.
            await chapters.nth(0).locator(":scope > summary").click();
            await chapters.nth(1).locator(":scope > summary").focus();
            await page.keyboard.press("Enter");
            await expect(chapters.nth(0)).toHaveAttribute("open");
            await expect(chapters.nth(1)).toHaveAttribute("open");
            await page.reload();
            await expect(chapters.nth(0)).toHaveAttribute("open");
            await expect(chapters.nth(1)).toHaveAttribute("open");

            await page.goto("/theory/deepening/movements?node=j%C5%8Ddan+choku+zuki");
            const target = page.locator('[id="study-node-j%C5%8Ddan%20choku%20zuki"]');
            await expect(target).toBeVisible();
            expect(await target.evaluate(element => {
                let ancestor = element.closest("details");
                while (ancestor) {
                    if (!ancestor.open) return false;
                    ancestor = ancestor.parentElement?.closest("details") ?? null;
                }
                return true;
            })).toBe(true);
            expect(await target.evaluate(element => {
                let count = 0;
                let ancestor = element.closest("details");
                while (ancestor) {
                    count++;
                    ancestor = ancestor.parentElement?.closest("details") ?? null;
                }
                return count;
            })).toBe(4); // Kihon chapter plus three source groups.
            await expect(page.locator(".study-static-group")).toHaveCount(15);
            await expect(page.locator(".study-static-group details")).toHaveCount(0);
            await page.screenshot({ path: testInfo.outputPath("deep-link.png") });

            // Open through actual native controls, including every deep branch.
            for (const summary of await page.locator(".study-topic details > summary").all()) {
                await summary.evaluate(element => {
                    if (!(element.parentElement as HTMLDetailsElement).open) (element as HTMLElement).click();
                });
            }
            await page.evaluate(() => document.fonts.ready);
            await expect(page.locator(".study-leaf")).toHaveCount(countTechniques(kihon));
            expect(await page.locator(".study-leaf").evaluateAll(leaves => leaves.every(leaf => leaf.getBoundingClientRect().height > 0))).toBe(true);
            const techniqueWidths = await page.locator(".study-leaf").evaluateAll(leaves => leaves.map(leaf => leaf.getBoundingClientRect().width));
            expect(Math.max(...techniqueWidths) - Math.min(...techniqueWidths)).toBeLessThanOrEqual(1);
            const overflow = await page.locator(".study-topic").evaluate(element => {
                const width = document.documentElement.clientWidth;
                return [...element.querySelectorAll("summary, .study-static-heading, .study-word")].filter(row => {
                    const box = row.getBoundingClientRect();
                    return box.width > 0 && (box.left < -1 || box.right > width + 1 || row.scrollWidth > row.clientWidth + 1);
                }).map(row => row.textContent?.slice(0, 100));
            });
            expect(overflow).toEqual([]);
            expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
            await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
            await page.screenshot({ path: testInfo.outputPath("expanded.png") });

            await page.goto("/theory/deepening/body-tools?section=fist");
            await expect(page).toHaveURL(/\/theory\/deepening\/movements\?section=fist/);
            await expect(page.locator('[data-word-id="459"]')).toBeVisible();
            expect(errors).toEqual([]);
        });
    });
}
