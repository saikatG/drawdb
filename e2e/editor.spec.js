import { test, expect } from "@playwright/test";

async function selectDatabase(page, dbName = "MySQL") {
  const modal = page.getByRole("dialog");
  await expect(modal).toBeVisible({ timeout: 10_000 });
  await modal.getByText(dbName, { exact: true }).click();
  await modal.getByRole("button", { name: /confirm/i }).click();
  await expect(modal).not.toBeVisible();
}

test.describe("Editor", () => {
  test("shows the database picker modal on first visit", async ({ page }) => {
    await page.goto("/editor");
    const modal = page.getByRole("dialog");
    await expect(modal).toBeVisible({ timeout: 10_000 });
    await expect(modal.getByText("MySQL")).toBeVisible();
    await expect(modal.getByText("PostgreSQL")).toBeVisible();
    await expect(modal.getByText("SQLite")).toBeVisible();
  });

  test("renders the canvas after selecting a database", async ({ page }) => {
    await page.goto("/editor");
    await selectDatabase(page, "MySQL");
    await expect(page.locator("#canvas")).toBeVisible();
  });

  test("renders sidebar tabs", async ({ page }) => {
    await page.goto("/editor");
    await selectDatabase(page, "MySQL");
    await expect(page.getByRole("tab", { name: /Tables/ })).toBeVisible();
    await expect(page.getByRole("tab", { name: /Relationships/ })).toBeVisible();
  });
});
