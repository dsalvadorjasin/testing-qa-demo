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
