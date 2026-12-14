import assert from "node:assert/strict";
import { once } from "node:events";
import { test, type TestContext } from "node:test";
import { createApp } from "../../src/app.js";
import { eligibleOrderId, eligibleReturn, returnReason, unknownOrderId } from "../support/fixtures.js";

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

function postReturn(baseURL: string, input: typeof eligibleReturn) {
  return fetch(`${baseURL}/api/returns`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
}

test("TC-01 POST /api/returns records the accepted return under its reference", async (t) => {
  const baseURL = await startApp(t);

  const response = await postReturn(baseURL, eligibleReturn);

  assert.equal(response.status, 201);
  const created = await response.json();
  assert.match(created.id, /^RET-\d+$/);
  assert.deepEqual(created, { id: created.id, ...eligibleReturn });
  const list = await fetch(`${baseURL}/api/returns`);
  assert.deepEqual(await list.json(), [created]);
});

test("TC-04 POST /api/returns rejects an unknown order without recording it", async (t) => {
  const baseURL = await startApp(t);

  const response = await postReturn(baseURL, { ...eligibleReturn, orderId: unknownOrderId });

  assert.equal(response.status, 404);
  assert.deepEqual(await response.json(), { error: "Order not found." });
  const list = await fetch(`${baseURL}/api/returns`);
  assert.deepEqual(await list.json(), []);
});

test("TC-05 POST /api/returns normalizes pasted order IDs and reasons", async (t) => {
  const baseURL = await startApp(t);

  const response = await postReturn(baseURL, {
    orderId: `  ${eligibleOrderId.toLowerCase()}  `,
    reason: `  ${returnReason}  `,
  });

  assert.equal(response.status, 201);
  assert.deepEqual(await response.json(), { id: "RET-1", ...eligibleReturn });
  const list = await fetch(`${baseURL}/api/returns`);
  assert.deepEqual(await list.json(), [{ id: "RET-1", ...eligibleReturn }]);
});

test("TC-06 POST /api/returns rejects a whitespace-only reason without recording it", async (t) => {
  const baseURL = await startApp(t);

  const response = await postReturn(baseURL, { ...eligibleReturn, reason: " \t " });

  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), { error: "Enter an order ID and a return reason." });
  const list = await fetch(`${baseURL}/api/returns`);
  assert.deepEqual(await list.json(), []);
});
