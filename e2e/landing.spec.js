import { test, expect } from "@playwright/test";

test.describe("Landing page", () => {
  test("displays the hero heading", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText("Draw, Copy, and Paste")).toBeVisible();
  });

  test("has a link to the editor", async ({ page }) => {
    await page.goto("/");
    const link = page.getByRole("link", { name: /Try it for yourself/i });
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute("href", "/editor");
  });

  test("navigates to the editor when the link is clicked", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: /Try it for yourself/i }).click();
    await expect(page).toHaveURL(/\/editor/);
  });
});
