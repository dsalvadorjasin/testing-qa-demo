import { expect, test } from "@playwright/test";
import { eligibleOrderId, returnReason } from "../support/fixtures.js";

test("support agent sees the reference for a submitted return", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("row").filter({ hasText: eligibleOrderId })).toBeVisible();
  await page.getByLabel("Order ID").fill(eligibleOrderId);
  await page.getByLabel("Return reason").fill(returnReason);

  const responsePromise = page.waitForResponse((response) =>
    response.url().endsWith("/api/returns") && response.request().method() === "POST");
  await page.getByRole("button", { name: "Submit return" }).click();
  const response = await responsePromise;

  expect(response.status()).toBe(201);
  const { id } = await response.json();
  expect(id).toMatch(/^RET-\d+$/);
  await expect(page.getByRole("status")).toHaveText(`Return submitted: ${id}`);
});
