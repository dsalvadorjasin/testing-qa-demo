import { expect, test, type Page } from "@playwright/test";
import { eligibleOrderId, expiredOrderId, lastEligibleOrderId, returnReason, unknownOrderId } from "../support/fixtures.js";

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

// DD-8 story cases: each title carries the test case ID and its linked Jira Task key.
// The Playwright web server is shared across tests, so stored-state checks filter by order ID or reference.

async function submitReturn(page: Page, orderId: string) {
  await page.goto("/");
  await expect(page.getByRole("row").filter({ hasText: eligibleOrderId })).toBeVisible();
  await page.getByLabel("Order ID").fill(orderId);
  await page.getByLabel("Return reason").fill(returnReason);
  const responsePromise = page.waitForResponse((response) =>
    response.url().endsWith("/api/returns") && response.request().method() === "POST");
  await page.getByRole("button", { name: "Submit return" }).click();
  return responsePromise;
}

async function storedReturnsFor(page: Page, orderId: string) {
  const response = await page.request.get("/api/returns");
  expect(response.status()).toBe(200);
  const returns: { id: string; orderId: string }[] = await response.json();
  return returns.filter((request) => request.orderId === orderId);
}

test("TC-03 [DD-11] support agent sees the reference for a day-30 return", async ({ page }) => {
  const response = await submitReturn(page, lastEligibleOrderId);

  expect(response.status(), `day-30 order ${lastEligibleOrderId} must be inside the inclusive 30-day window (AC1)`).toBe(201);
  const { id } = await response.json();
  expect(id).toMatch(/^RET-\d+$/);
  await expect(page.getByRole("status")).toHaveText(`Return submitted: ${id}`);
});

test("TC-04 [DD-12] support agent sees the same reference the API returned and a cleared form", async ({ page }) => {
  const response = await submitReturn(page, eligibleOrderId);

  expect(response.status()).toBe(201);
  const created = await response.json();
  await expect(page.getByRole("status")).toHaveText(`Return submitted: ${created.id}`);
  await expect(page.getByRole("status")).toHaveAttribute("data-error", "false");
  await expect(page.getByLabel("Order ID")).toHaveValue("");
  await expect(page.getByLabel("Return reason")).toHaveValue("");
  expect((await storedReturnsFor(page, eligibleOrderId)).filter(({ id }) => id === created.id)).toHaveLength(1);
});

test("TC-06 [DD-14] support agent is told the return window is closed for a day-31 order", async ({ page }) => {
  const response = await submitReturn(page, expiredOrderId);

  expect(response.status()).toBe(422);
  await expect(page.getByRole("status")).toHaveText("The return window is closed.");
  await expect(page.getByRole("status")).toHaveAttribute("data-error", "true");
  expect(await storedReturnsFor(page, expiredOrderId)).toEqual([]);
});

test("TC-08 [DD-16] support agent is told the order was not found", async ({ page }) => {
  const response = await submitReturn(page, unknownOrderId);

  expect(response.status()).toBe(404);
  await expect(page.getByRole("status")).toHaveText("Order not found.");
  await expect(page.getByRole("status")).toHaveAttribute("data-error", "true");
  expect(await storedReturnsFor(page, unknownOrderId)).toEqual([]);
});

test("TC-12 [DD-20] form does not submit without an order ID and a reason", async ({ page }) => {
  const posts: string[] = [];
  page.on("request", (request) => {
    if (request.method() === "POST" && request.url().endsWith("/api/returns")) posts.push(request.url());
  });
  await page.goto("/");
  const submit = page.getByRole("button", { name: "Submit return" });

  await submit.click();
  expect(await page.getByLabel("Order ID").evaluate((input: HTMLInputElement) => input.validity.valueMissing)).toBe(true);

  await page.getByLabel("Order ID").fill(eligibleOrderId);
  await submit.click();
  expect(await page.getByLabel("Return reason").evaluate((input: HTMLTextAreaElement) => input.validity.valueMissing)).toBe(true);

  await expect(page.getByRole("status")).toHaveText("");
  expect(posts).toEqual([]);
});

test("TC-13 [DD-21] double-clicking Submit return creates only one return", async ({ page }) => {
  const posts: string[] = [];
  page.on("request", (request) => {
    if (request.method() === "POST" && request.url().endsWith("/api/returns")) posts.push(request.url());
  });
  await page.goto("/");
  await page.getByLabel("Order ID").fill(eligibleOrderId);
  await page.getByLabel("Return reason").fill(returnReason);
  const responsePromise = page.waitForResponse((response) =>
    response.url().endsWith("/api/returns") && response.request().method() === "POST");

  await page.getByRole("button", { name: "Submit return" }).dblclick();
  const created = await (await responsePromise).json();

  await expect(page.getByRole("status")).toHaveText(`Return submitted: ${created.id}`);
  expect(posts).toHaveLength(1);
  expect((await storedReturnsFor(page, eligibleOrderId)).filter(({ id }) => id === created.id)).toHaveLength(1);
});
