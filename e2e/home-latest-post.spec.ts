import { test, expect, type Page } from "./fixtures";
import { discoverPosts } from "../scripts/blog-posts.mjs";

/**
 * Social traffic lands on the homepage, and the previous latest-post card
 * lived in #writing, under a min-h-screen hero. At 360x640 that was a full
 * viewport below the fold, so the card never got a click. This pins the new
 * placement: the card is in the first viewport, clear of the fixed nav.
 *
 * The card also has to survive a long title. "A Retry Is Not a Replay" was
 * one line at 360px; "A Stuck Agent Looks Exactly Like a Busy One" wraps to
 * three at text-lg / leading-snug and pushed the card 10px past the viewport
 * (Deploy run 46422833820). The fixture below paints the longest title in
 * the registry so the next long title fails here, not on a Pages deploy.
 */
test.describe("Homepage latest-post path", () => {
  test.use({ viewport: { width: 360, height: 640 } });

  test("the latest post card is fully on screen at 360x640", async ({ page }) => {
    await page.goto("/");

    const latest = page.locator("a[data-latest-post]");
    await expect(latest).toBeVisible();

    const box = await measureCard(page);
    expect(box.top).toBeGreaterThanOrEqual(box.navBottom);
    expect(box.bottom).toBeLessThanOrEqual(box.viewport);
  });

  test("the card stays on screen with the longest registry title", async ({
    page,
  }) => {
    const longest = discoverPosts().reduce((best, post) =>
      post.title.length > best.title.length ? post : best
    );

    await page.goto("/");
    const latest = page.locator("a[data-latest-post]");
    await expect(latest).toBeVisible();

    await latest.locator("h2").evaluate((el, title) => {
      el.textContent = title;
    }, longest.title);

    const box = await measureCard(page);
    expect(box.top).toBeGreaterThanOrEqual(box.navBottom);
    expect(box.bottom).toBeLessThanOrEqual(box.viewport);
    expect(box.title).toBe(longest.title);
  });

  test("the card is a permalink into the latest post", async ({ page }) => {
    await page.goto("/");
    const latest = page.locator("a[data-latest-post]");
    const href = await latest.getAttribute("href");
    expect(href).toMatch(/^\/blog\/.+\/$/);

    await latest.click();
    await expect(page).toHaveURL(href!);
    await expect(page.locator("h1").first()).toBeVisible();
  });
});

async function measureCard(page: Page) {
  return page.locator("a[data-latest-post]").evaluate((el) => {
    const r = el.getBoundingClientRect();
    const navBottom = Math.max(
      0,
      ...Array.from(document.querySelectorAll("nav, header"))
        .filter((node) => {
          const pos = getComputedStyle(node).position;
          return pos === "fixed" || pos === "sticky";
        })
        .map((node) => node.getBoundingClientRect().bottom)
    );
    return {
      title: el.querySelector("h2")?.textContent ?? "",
      top: r.top,
      bottom: r.bottom,
      navBottom,
      viewport: window.innerHeight,
    };
  });
}
