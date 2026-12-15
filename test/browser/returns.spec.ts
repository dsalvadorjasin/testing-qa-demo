import { expect, test, type APIRequestContext, type Page, type Route } from "@playwright/test";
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

async function fillReturn(page: Page, orderId: string) {
  await page.goto("/");
  await page.getByLabel("Order ID").fill(orderId);
  await page.getByLabel("Return reason").fill(returnReason);
}

async function submitReturn(page: Page) {
  const responsePromise = page.waitForResponse((response) =>
    response.url().endsWith("/api/returns") && response.request().method() === "POST");
  await page.getByRole("button", { name: "Submit return" }).click();
  return responsePromise;
}

async function listReturns(request: APIRequestContext) {
  const response = await request.get("/api/returns");
  expect(response.status()).toBe(200);
  return response.json();
}

for (const { name, orderId } of [
  { name: "TC-02 (AIE-3) support agent sees the exact API reference", orderId: eligibleOrderId },
  { name: "TC-04 (AIE-5) support agent submits on calendar day 30 and sees the reference", orderId: "ORD-1002" },
]) {
  test(name, async ({ page }) => {
    await fillReturn(page, orderId);
    const response = await submitReturn(page);

    expect(response.status(), await response.text()).toBe(201);
    const { id } = await response.json();
    expect(id).toMatch(/^RET-\d+$/);
    await expect(page.getByRole("status")).toHaveText(`Return submitted: ${id}`);
  });
}

for (const { name, orderId, status, message } of [
  {
    name: "TC-06 (AIE-7) support agent sees that the return window is closed",
    orderId: "ORD-1003",
    status: 422,
    message: "The return window is closed.",
  },
  {
    name: "TC-08 (AIE-9) support agent sees that the order was not found",
    orderId: "ORD-9999",
    status: 404,
    message: "Order not found.",
  },
]) {
  test(name, async ({ page, request }) => {
    const before = await listReturns(request);
    await fillReturn(page, orderId);
    const response = await submitReturn(page);

    expect(response.status()).toBe(status);
    await expect(page.getByRole("status")).toHaveText(message);
    expect(await listReturns(request)).toEqual(before);
  });
}

test("TC-11 (AIE-12) support agent retries after submission fails before reaching the server", async ({ page, request }) => {
  const before = await listReturns(request);
  await fillReturn(page, eligibleOrderId);
  const submit = page.getByRole("button", { name: "Submit return" });
  const returnsRoute = "**/api/returns";
  const abortPost = (route: Route) => route.request().method() === "POST" ? route.abort() : route.fallback();
  await page.route(returnsRoute, abortPost);
  await submit.click();

  await expect(page.getByRole("status")).toHaveText("Unable to submit the return. Try again.");
  await expect(page.getByLabel("Order ID")).toHaveValue(eligibleOrderId);
  await expect(page.getByLabel("Return reason")).toHaveValue(returnReason);
  await expect(submit).toBeEnabled();
  expect(await listReturns(request)).toEqual(before);

  await page.unroute(returnsRoute, abortPost);
  const response = await submitReturn(page);

  expect(response.status()).toBe(201);
  const { id } = await response.json();
  expect(id).toMatch(/^RET-\d+$/);
  await expect(page.getByRole("status")).toHaveText(`Return submitted: ${id}`);
  expect(await listReturns(request)).toEqual([...before, { id, orderId: eligibleOrderId, reason: returnReason }]);
});
