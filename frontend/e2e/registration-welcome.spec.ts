import { expect, test } from "@playwright/test";
import { CURRENT_VERSION } from "../src/changelog-entries";

for (const viewport of [{ width:390, height:844 }, { width:1280, height:900 }]) {
  test.describe(`Welcome link: ${viewport.width}px`, () => {
    test.use({ viewport, locale:"sv-SE", serviceWorkers:"block", ignoreHTTPSErrors:true });

    test("waits for a click, keeps the token out of the URL and storage, and opens an ordinary session", async ({ page }, testInfo) => {
      const token="A".repeat(43);
      let consumed=false;
      let consumeRequests=0;
      let codeRequests=0;
      const user={ id:"00000000-0000-4000-8000-000000000005", email:"welcome@example.invalid", displayName:"Welcome Person", branchId:"karlstad", roles:[], linkedIdentities:{email:{sub:"welcome@example.invalid"}}, language:"sv" };
      await page.addInitScript(version => {
        localStorage.setItem("lastSeenVersion",version);
        localStorage.setItem("notifications-prompt-dismissed","true");
      },CURRENT_VERSION);
      await page.route("**/auth/**",route=>{
        const path=new URL(route.request().url()).pathname;
        if(path==="/auth/welcome/context") return route.fulfill({json:{email:user.email}});
        if(path==="/auth/welcome/consume") {
          expect(route.request().method()).toBe("POST");
          expect(route.request().postDataJSON()).toEqual({token});
          consumeRequests++;
          if(consumed)return route.fulfill({status:400,json:{error:"invalid_link"}});
          consumed=true;return route.fulfill({status:204});
        }
        if(path==="/auth/email/start"){codeRequests++;return route.fulfill({status:500});}
        if(path==="/auth/me")return route.fulfill(consumed?{json:user}:{status:401});
        if(path==="/auth/refresh")return route.fulfill({status:401});
        return route.fulfill({status:204});
      });
      await page.route("**/api/**",route=>route.fulfill({status:route.request().method()==="GET"?404:204}));
      await page.route("**/push/**",route=>route.fulfill({status:204}));
      await page.goto(`/welcome#token=${token}&language=sv`);
      await expect(page.getByRole("heading",{name:"Välkommen till appen!"})).toBeVisible();
      await expect(page.getByText(user.email,{exact:true})).toBeVisible();
      expect(page.url()).toBe("https://localhost:5173/welcome");
      expect(consumeRequests).toBe(0);expect(codeRequests).toBe(0);
      expect(await page.evaluate(()=>JSON.stringify({...localStorage,...sessionStorage}))).not.toContain(token);
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
      await page.screenshot({path:testInfo.outputPath("welcome-before-click.png"),fullPage:true});
      await page.getByRole("button",{name:"Fortsätt till appen"}).click();
      await expect(page).toHaveURL("https://localhost:5173/");
      await expect(page.getByRole("heading",{name:"Välkommen till appen!"})).toBeHidden();
      await expect.poll(()=>page.evaluate(()=>localStorage.getItem("sync-backend-connected"))).toBe("true");
      expect(consumeRequests).toBe(1);expect(codeRequests).toBe(0);
    });

    test("offers ordinary sign-in for an expired link",async({page},testInfo)=>{
      await page.route("**/auth/welcome/context",route=>route.fulfill({status:400,json:{error:"invalid_link"}}));
      await page.goto(`/welcome#token=${"A".repeat(43)}&language=sv`);
      await expect(page.getByText(/Länken har gått ut eller har redan använts/)).toBeVisible();
      await expect(page.getByRole("link",{name:"Till inloggningen"})).toHaveAttribute("href","/");
      await expect(page.getByRole("button",{name:"Fortsätt till appen"})).toBeHidden();
      await page.screenshot({path:testInfo.outputPath("welcome-expired.png"),fullPage:true});
    });

    test("captures a second welcome link opened in the same tab", async ({ page }) => {
      const firstToken = "A".repeat(43);
      const secondToken = "B".repeat(43);
      let consumeRequests = 0;
      await page.route("**/auth/welcome/context", route => {
        const { token } = route.request().postDataJSON();
        return route.fulfill({ json: { email: token === firstToken ? "first@example.invalid" : "second@example.invalid" } });
      });
      await page.route("**/auth/welcome/consume", route => {
        consumeRequests++;
        return route.fulfill({ status: 204 });
      });
      await page.goto(`/welcome#token=${firstToken}&language=sv`);
      await expect(page.getByText("first@example.invalid", { exact: true })).toBeVisible();
      await page.goto(`/welcome#token=${secondToken}&language=en`);
      await expect(page).toHaveURL("https://localhost:5173/welcome");
      await expect(page.getByText("second@example.invalid", { exact: true })).toBeVisible();
      await expect(page.getByRole("button", { name: "Continue to the app" })).toBeVisible();
      expect(await page.evaluate(() => JSON.stringify({ ...localStorage, ...sessionStorage }))).not.toContain(secondToken);
      expect(consumeRequests).toBe(0);
    });
  });
}
