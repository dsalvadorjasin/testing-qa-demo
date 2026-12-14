import assert from "node:assert/strict";
import { test } from "node:test";
import { demoNow, demoOrders } from "../../src/demo-data.js";
import { createReturnsDesk } from "../../src/returns.js";
import { eligibleReturn } from "../support/fixtures.js";

test("submit records an eligible return with a reference", () => {
  const desk = createReturnsDesk(demoOrders, demoNow);
  const expected = { id: "RET-1", ...eligibleReturn };

  assert.deepEqual(desk.submit(eligibleReturn), { status: 201, body: expected });
  assert.deepEqual(desk.listReturns(), [expected]);
});

test("submit does not record a return for an unknown order", () => {
  const desk = createReturnsDesk(demoOrders, demoNow);

  assert.equal(desk.submit({ ...eligibleReturn, orderId: "ORD-9999" }).status, 404);
  assert.deepEqual(desk.listReturns(), []);
});
