import { expect, test, type Page } from "@playwright/test";
import { eligibleOrderId, lastEligibleOrderId, lateExpiredOrderId, returnReason, unknownOrderId } from "../support/fixtures.js";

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

async function submitReturn(page: Page, orderId: string) {
  await page.goto("/");
  await page.getByLabel("Order ID").fill(orderId);
  await page.getByLabel("Return reason").fill(returnReason);

  const responsePromise = page.waitForResponse((response) =>
    response.url().endsWith("/api/returns") && response.request().method() === "POST");
  await page.getByRole("button", { name: "Submit return" }).click();
  return responsePromise;
}

test("TC-02 support agent can submit a return on calendar day 30", async ({ page }) => {
  const response = await submitReturn(page, lastEligibleOrderId);
  const body = await response.json();

  expect(response.status(), "Day 30 is inclusive: the return should be accepted").toBe(201);
  expect(body.id).toMatch(/^RET-\d+$/);
  await expect(page.getByRole("status")).toHaveText(`Return submitted: ${body.id}`);
});

test("TC-07 support agent sees an expired return even before 31 full days elapse", async ({ page }) => {
  const response = await submitReturn(page, lateExpiredOrderId);

  expect(response.status()).toBe(422);
  await expect(page.getByRole("status")).toHaveText("The return window is closed.");
});

test("TC-04 support agent sees that the order was not found", async ({ page }) => {
  await submitReturn(page, unknownOrderId);

  await expect(page.getByRole("status")).toHaveText("Order not found.");
});
