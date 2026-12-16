import assert from "node:assert/strict";
import { once } from "node:events";
import { test, type TestContext } from "node:test";
import { createApp } from "../../src/app.js";
import { eligibleReturn, expiredOrderId, lastEligibleOrderId, unknownOrderId } from "../support/fixtures.js";

async function startApp(t: TestContext) {
  const app = createApp();
  app.listen(0, "127.0.0.1");
  t.after(() => new Promise<void>((resolve, reject) => {
    app.close((error) => error ? reject(error) : resolve());
  }));
  await once(app, "listening");
  const address = app.address();
  assert.ok(address && typeof address !== "string");
  return `http://127.0.0.1:${address.port}`;
}

test("POST /api/returns confirms an eligible order", async (t) => {
  const baseURL = await startApp(t);

  const response = await fetch(`${baseURL}/api/returns`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(eligibleReturn),
  });

  assert.equal(response.status, 201);
  assert.deepEqual(await response.json(), { id: "RET-1", ...eligibleReturn });
});

test("POST /api/returns rejects an expired order without recording it", async (t) => {
  const baseURL = await startApp(t);

  const response = await fetch(`${baseURL}/api/returns`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...eligibleReturn, orderId: "ORD-1003" }),
  });

  assert.equal(response.status, 422);
  assert.deepEqual(await response.json(), { error: "The return window is closed." });
  const list = await fetch(`${baseURL}/api/returns`);
  assert.deepEqual(await list.json(), []);
});

// DD-8 story cases: each title carries the test case ID and its linked Jira Task key.

function postReturn(baseURL: string, body: unknown) {
  return fetch(`${baseURL}/api/returns`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

async function listReturns(baseURL: string) {
  const response = await fetch(`${baseURL}/api/returns`);
  assert.equal(response.status, 200);
  return response.json();
}

test("TC-01 [DD-9] POST /api/returns accepts a day-10 return and records it under its reference", async (t) => {
  const baseURL = await startApp(t);

  const response = await postReturn(baseURL, eligibleReturn);

  assert.equal(response.status, 201);
  const created = await response.json();
  assert.match(created.id, /^RET-\d+$/);
  assert.deepEqual(created, { id: created.id, ...eligibleReturn });
  assert.deepEqual(await listReturns(baseURL), [created]);
});

test("TC-02 [DD-10] POST /api/returns accepts a return on day 30 after purchase", async (t) => {
  const baseURL = await startApp(t);
  const dayThirtyReturn = { ...eligibleReturn, orderId: lastEligibleOrderId };

  const response = await postReturn(baseURL, dayThirtyReturn);

  assert.equal(response.status, 201, `day-30 order ${lastEligibleOrderId} must be inside the inclusive 30-day window (AC1)`);
  const created = await response.json();
  assert.match(created.id, /^RET-\d+$/);
  assert.deepEqual(created, { id: created.id, ...dayThirtyReturn });
  assert.deepEqual(await listReturns(baseURL), [created]);
});

test("TC-05 [DD-13] POST /api/returns rejects a day-31 return with 422 and creates no return", async (t) => {
  const baseURL = await startApp(t);

  const response = await postReturn(baseURL, { ...eligibleReturn, orderId: expiredOrderId });

  assert.equal(response.status, 422);
  assert.deepEqual(await response.json(), { error: "The return window is closed." });
  assert.deepEqual(await listReturns(baseURL), []);
});

test("TC-07 [DD-15] POST /api/returns rejects an unknown order with 404 and creates no return", async (t) => {
  const baseURL = await startApp(t);

  const response = await postReturn(baseURL, { ...eligibleReturn, orderId: unknownOrderId });

  assert.equal(response.status, 404);
  assert.deepEqual(await response.json(), { error: "Order not found." });
  assert.deepEqual(await listReturns(baseURL), []);
});

test("TC-09 [DD-17] POST /api/returns rejects a missing order ID or reason with 400 and creates no return", async (t) => {
  const baseURL = await startApp(t);

  for (const body of [{ reason: eligibleReturn.reason }, { orderId: eligibleReturn.orderId, reason: "   " }]) {
    const response = await postReturn(baseURL, body);
    assert.equal(response.status, 400, JSON.stringify(body));
    assert.deepEqual(await response.json(), { error: "Enter an order ID and a return reason." });
  }
  assert.deepEqual(await listReturns(baseURL), []);
});

test("TC-10 [DD-18] POST /api/returns gives each accepted return its own reference", async (t) => {
  const baseURL = await startApp(t);

  const first = await (await postReturn(baseURL, eligibleReturn)).json();
  const second = await (await postReturn(baseURL, { ...eligibleReturn, reason: "Wrong size" })).json();

  assert.match(first.id, /^RET-\d+$/);
  assert.match(second.id, /^RET-\d+$/);
  assert.notEqual(first.id, second.id);
  assert.deepEqual(await listReturns(baseURL), [first, second]);
});

test("TC-11 [DD-19] POST /api/returns rejects malformed or oversized JSON with 400 and creates no return", async (t) => {
  const baseURL = await startApp(t);
  const oversized = { ...eligibleReturn, reason: "x".repeat(9000) };

  for (const body of ["{not json", JSON.stringify(oversized)]) {
    const response = await postReturn(baseURL, body);
    assert.equal(response.status, 400);
    assert.deepEqual(await response.json(), { error: "Send a valid JSON request." });
  }
  assert.deepEqual(await listReturns(baseURL), []);
});
