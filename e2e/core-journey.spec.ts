import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";
import pkg from "../package.json";

test.describe("crypto::compare core journeys", () => {
  for (const width of [1366, 390]) {
    test(`current advisory is reachable and readable at ${width}px`, async ({ page, request }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      await page.getByRole("link", { name: "December 2026 advisory: accelerate PQ migration" }).click();
      await expect(page.getByRole("heading", { name: "Current cryptography advisories", exact: true })).toBeVisible();
      await expect(page.getByText(/Locally trusted private PKIs are excluded/)).toBeVisible();
      await expect(page.getByText(/Planned enforcement: March 15, 2027, 00:00 UTC/)).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);

      const response = await request.get("/data/security-advisories.json");
      expect(response.ok()).toBeTruthy();
      const exported = await response.json();
      expect(exported.version).toBe(pkg.version);
      const chrome = exported.data.advisories.find((entry: { id: string }) => entry.id === "chrome-p256-ca-2027-03");
      expect(chrome.effectiveAt).toBe("2027-03-15T00:00:00Z");
      expect(chrome.scope).toContain("P-256 leaf keys remain accepted");
      expect(exported.data.algorithmContexts.p256.advisoryIds).toContain(chrome.id);
      expect(exported.data.algorithmContexts.aes256gcm).toBeUndefined();
    });

    test(`category details keep keyboard focus and reset disclosures at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      const toggle = page.getByRole("button", { name: /Learn more — expand/ });
      await expect(toggle).toBeVisible();
      const original = await toggle.elementHandle();
      expect(original).not.toBeNull();
      await toggle.focus();
      await toggle.press("Enter");
      const expanded = page.getByRole("button", { name: /Less — collapse/ });
      await expect(expanded).toBeFocused();
      expect(await original!.evaluate((button) => button.isConnected && document.activeElement === button)).toBe(true);

      await page.getByRole("button", { name: "Expand What it does" }).click();
      await expect(page.getByRole("button", { name: "Collapse What it does" })).toHaveAttribute("aria-expanded", "true");
      await expanded.focus();
      await expanded.press("Enter");
      await expect(toggle).toBeFocused();
      expect(await original!.evaluate((button) => button.isConnected && document.activeElement === button)).toBe(true);
      await toggle.press("Enter");
      await expect(expanded).toBeFocused();
      await expect(page.getByRole("button", { name: "Expand What it does" })).toHaveAttribute("aria-expanded", "false");
    });
  }

  test("does not preload guide routes before the visitor chooses one", async ({ page }) => {
    const speculativeRoutes: string[] = [];
    page.on("request", (request) => {
      const url = new URL(request.url());
      if (url.searchParams.has("_rsc")) {
        speculativeRoutes.push(url.pathname);
      }
    });

    await page.goto("/");
    await page.waitForLoadState("networkidle");

    expect(speculativeRoutes).toEqual([]);
  });

  test("loads deep knowledge sections only when the visitor approaches them", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");

    const hybridPatterns = page.getByRole("button", { name: /show hybrid cryptography patterns/i });
    await expect(hybridPatterns).toHaveCount(0);

    await page.locator("footer").scrollIntoViewIfNeeded();
    await expect(hybridPatterns).toBeVisible();
  });

  test("loads the comparison workspace only after an algorithm is selected", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByText("Select one more algorithm to compare.")).toHaveCount(0);

    await page.getByRole("button", { name: "Compare — add AES-256-GCM to comparison" }).click();
    await expect(page.getByText("Select one more algorithm to compare.")).toBeVisible();

    await page.getByRole("button", { name: "Compare — add ChaCha20-Poly1305 to comparison" }).click();
    await expect(page.getByRole("button", { name: "Compare 2 selected algorithms" })).toBeVisible();
  });

  test("curve advisories remain visible and survive downloaded comparison reports", async ({ page }) => {
    await page.goto("/?cat=curve");
    const p256 = page.getByRole("article", { name: "P-256", exact: true });
    await expect(p256.getByText(/Review P-256 ECDH and ECDSA deployments/)).toBeVisible();
    await p256.getByRole("button", { name: "Compare — add P-256 to comparison" }).click();
    await page.getByRole("button", { name: "Compare — add P-384 to comparison" }).click();
    await page.getByRole("button", { name: "Compare 2 selected algorithms" }).click();
    const dialog = page.getByRole("dialog", { name: /Comparison/ });
    await dialog.getByText("Read scope, actions, and primary sources", { exact: true }).first().click();
    await expect(dialog.getByText(/Locally trusted private PKIs are excluded/).first()).toBeVisible();

    for (const [label, extension] of [["CSV", "csv"], ["MD", "md"], ["JSON", "json"]]) {
      const downloaded = page.waitForEvent("download");
      await dialog.getByRole("button", { name: label, exact: true }).click();
      const download = await downloaded;
      expect(download.suggestedFilename()).toBe(`comparison.${extension}`);
      const path = await download.path();
      expect(path).not.toBeNull();
      const content = await readFile(path!, "utf8");
      expect(content).toContain("Current Advisory");
      expect(content).toContain("P-256 leaf keys remain accepted");
      expect(content).toContain("2027-03-15T00:00:00Z");
    }
  });

  test("loads keyboard help only when the visitor requests it", async ({ page }) => {
    await page.goto("/");

    const shortcuts = page.getByRole("dialog", { name: "Keyboard Shortcuts" });
    await expect(shortcuts).toHaveCount(0);

    await page.keyboard.press("Shift+?");
    await expect(shortcuts).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(shortcuts).toHaveCount(0);
  });

  test("loads implementation records only when algorithm details are opened", async ({ page }) => {
    await page.goto("/");

    const aesCard = page.getByRole("article", { name: "AES-256-GCM" });
    await expect(aesCard.getByText("8 implementations")).toBeVisible();
    await expect(aesCard.getByText("ring", { exact: true })).toHaveCount(0);

    await aesCard.getByRole("button", { name: "Show AES-256-GCM details" }).click();
    await expect(aesCard.getByText("Implementations", { exact: true })).toBeVisible();
    await expect(aesCard.getByText("ring", { exact: true })).toBeVisible();
  });

  test("loads without Content Security Policy browser issues", async ({ page, context }) => {
    const devtools = await context.newCDPSession(page);
    const issues: unknown[] = [];

    devtools.on("Audits.issueAdded", ({ issue }) => {
      if (issue.code === "ContentSecurityPolicyIssue") {
        issues.push(issue.details.contentSecurityPolicyIssueDetails);
      }
    });
    await devtools.send("Audits.enable");

    await page.goto("/");
    await page.waitForLoadState("networkidle");

    expect(issues).toEqual([]);
  });

  test("home loads, search filters the algorithm grid", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByRole("button", { name: /crypto::compare.*back to main menu/i })).toBeVisible();

    // Grid loads with the default category; the first card should be present.
    await expect(page.getByText("AES-256-GCM").first()).toBeVisible();

    // Default category is "symmetric"; search is scoped to it. Filter to ChaCha
    // and assert the grid narrows (AES drops out, ChaCha remains).
    const search = page.getByRole("textbox", { name: "Search algorithms" });
    await search.fill("chacha");

    await expect(page.getByText("ChaCha20-Poly1305").first()).toBeVisible();
    await expect(page.getByText("AES-256-GCM")).toHaveCount(0);
  });

  test("labs index renders and filters", async ({ page }) => {
    await page.goto("/labs/");

    await expect(page.getByRole("heading", { name: "Interactive Labs" })).toBeVisible();
    await expect(page.getByText(/Showing \d+ of \d+ labs/)).toBeVisible();

    await page.getByRole("searchbox", { name: "Search labs" }).fill("kyber");
    await expect(page.getByRole("link", { name: /Kyber Vault/ }).first()).toBeVisible();
  });

  test("about page states the educational disclaimer", async ({ page }) => {
    await page.goto("/about/");

    await expect(page.getByRole("heading", { name: "About & Methodology" })).toBeVisible();
    await expect(
      page.getByText(/educational reference, not a substitute for a cryptographic review/i),
    ).toBeVisible();
  });

  // The shipped-HTML half of the frozen-snapshot guard. src/__tests__/site-stats.test.ts
  // proves the sources all read one constant; this proves the exported page a
  // crawler sees does not contradict itself. It shipped saying "123 hands-on
  // crypto-lab demos" in <meta name="description"> and "192 hands-on crypto-lab
  // demos" in the body of the very same document, 69 apart.
  test("labs head and body state the same demo count", async ({ page }) => {
    await page.goto("/labs/");

    const count = (text: string | null, pattern: RegExp) => {
      const match = text?.match(pattern);
      expect(match, `expected ${pattern} in: ${text}`).not.toBeNull();
      return Number.parseInt(match![1], 10);
    };

    const description = await page.locator('meta[name="description"]').getAttribute("content");
    const alt = await page.locator('meta[property="og:image:alt"]').getAttribute("content");
    const body = await page.getByText(/hands-on crypto-lab demos linked/).first().textContent();

    const rendered = count(body, /(\d+) hands-on/);
    expect(rendered).toBeGreaterThan(0);
    expect(count(description, /(\d+) hands-on/)).toBe(rendered);
    expect(count(alt, /(\d+) linked labs/)).toBe(rendered);
  });

  test("serves robots.txt and sitemap.xml", async ({ request }) => {
    const robots = await request.get("/robots.txt");
    expect(robots.ok()).toBeTruthy();
    expect(await robots.text()).toContain("Sitemap:");

    const sitemap = await request.get("/sitemap.xml");
    expect(sitemap.ok()).toBeTruthy();
    expect(await sitemap.text()).toContain("/labs/");
  });
});
