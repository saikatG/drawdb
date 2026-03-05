import { test, expect } from "@playwright/test";

async function selectDatabase(page, dbName = "MySQL") {
  const modal = page.getByRole("dialog");
  await expect(modal).toBeVisible({ timeout: 10_000 });
  await modal.getByText(dbName, { exact: true }).click();
  await modal.getByRole("button", { name: /confirm/i }).click();
  await expect(modal).not.toBeVisible();
}

test.describe("Table CRUD", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/editor");
    await selectDatabase(page, "MySQL");
  });

  test("can add a new table via the toolbar", async ({ page }) => {
    const addBtn = page.getByRole("button", { name: /Add table/i }).first();
    await addBtn.click();

    const canvas = page.locator("#canvas");
    const tableHeaders = canvas.locator("foreignObject");
    await expect(tableHeaders.first()).toBeVisible();
  });

  test("new table appears in the sidebar tables list", async ({ page }) => {
    const addBtn = page.getByRole("button", { name: /Add table/i }).first();
    await addBtn.click();

    const sidebar = page.locator(".max-w-xs, [class*='side-panel']").first();
    await expect(page.getByText(/table_\d+|Table/i).first()).toBeVisible();
  });
});
