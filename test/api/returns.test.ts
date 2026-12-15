import assert from "node:assert/strict";
import { once } from "node:events";
import { test, type TestContext } from "node:test";
import { createApp } from "../../src/app.js";
import { eligibleReturn } from "../support/fixtures.js";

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

function postReturn(baseURL: string, payload: unknown) {
  return fetch(`${baseURL}/api/returns`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

async function listReturns(baseURL: string) {
  const response = await fetch(`${baseURL}/api/returns`);
  assert.equal(response.status, 200);
  return response.json();
}

for (const { name, payload, expected } of [
  {
    name: "TC-01 (AIE-2) POST /api/returns records an eligible order and returns its reference",
    payload: eligibleReturn,
    expected: eligibleReturn,
  },
  {
    name: "TC-03 (AIE-4) POST /api/returns accepts an order on calendar day 30",
    payload: { ...eligibleReturn, orderId: "ORD-1002" },
    expected: { ...eligibleReturn, orderId: "ORD-1002" },
  },
  {
    name: "TC-10 (AIE-11) POST /api/returns normalizes a padded order ID and reason",
    payload: { orderId: ` ${eligibleReturn.orderId.toLowerCase()} `, reason: ` ${eligibleReturn.reason} ` },
    expected: eligibleReturn,
  },
]) {
  test(name, async (t) => {
    const baseURL = await startApp(t);
    const response = await postReturn(baseURL, payload);
    const body = await response.json();

    assert.equal(response.status, 201, JSON.stringify(body));
    assert.match(body.id, /^RET-\d+$/);
    assert.deepEqual(body, { id: body.id, ...expected });
    assert.deepEqual(await listReturns(baseURL), [body]);
  });
}

test("TC-05 (AIE-6) POST /api/returns rejects day-31 orders without recording them", async (t) => {
  for (const orderId of ["ORD-1003", "ORD-1004"]) {
    const baseURL = await startApp(t);
    const response = await postReturn(baseURL, { ...eligibleReturn, orderId });

    assert.equal(response.status, 422, orderId);
    assert.deepEqual(await response.json(), { error: "The return window is closed." }, orderId);
    assert.deepEqual(await listReturns(baseURL), [], orderId);
  }
});

test("TC-07 (AIE-8) POST /api/returns rejects an unknown order without recording it", async (t) => {
  const baseURL = await startApp(t);
  const response = await postReturn(baseURL, { ...eligibleReturn, orderId: "ORD-9999" });

  assert.equal(response.status, 404);
  assert.deepEqual(await response.json(), { error: "Order not found." });
  assert.deepEqual(await listReturns(baseURL), []);
});

test("TC-09 (AIE-10) POST /api/returns rejects missing, whitespace-only, or non-string fields", async (t) => {
  const baseURL = await startApp(t);
  const invalidPayloads = {
    "missing order ID": { reason: eligibleReturn.reason },
    "missing reason": { orderId: eligibleReturn.orderId },
    "whitespace-only order ID": { ...eligibleReturn, orderId: " \t " },
    "whitespace-only reason": { ...eligibleReturn, reason: " \t " },
    "non-string order ID": { ...eligibleReturn, orderId: 1001 },
    "non-string reason": { ...eligibleReturn, reason: 42 },
  };

  for (const [variant, payload] of Object.entries(invalidPayloads)) {
    const response = await postReturn(baseURL, payload);

    assert.equal(response.status, 400, variant);
    assert.deepEqual(await response.json(), { error: "Enter an order ID and a return reason." }, variant);
    assert.deepEqual(await listReturns(baseURL), [], variant);
  }
});
