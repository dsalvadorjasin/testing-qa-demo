export type Order = {
  id: string;
  purchasedAt: string;
};

type ReturnRequest = {
  id: string;
  orderId: string;
  reason: string;
};

const dayMs = 86_400_000;
const returnWindowDays = 30;

function utcDay(date: Date): number {
  return Math.floor(date.getTime() / dayMs);
}

export function createReturnsDesk(orders: readonly Order[], now: () => Date) {
  const ordersById = new Map(orders.map((order) => [order.id, order]));
  const returns: ReturnRequest[] = [];

  return {
    listReturns: () => [...returns],
    submit(input: unknown) {
      const body = input as { orderId?: unknown; reason?: unknown } | null;
      const orderId = typeof body?.orderId === "string" ? body.orderId.trim().toUpperCase() : "";
      const reason = typeof body?.reason === "string" ? body.reason.trim() : "";
      if (!orderId || !reason) {
        return { status: 400, body: { error: "Enter an order ID and a return reason." } };
      }

      const order = ordersById.get(orderId);
      if (!order) {
        return { status: 404, body: { error: "Order not found." } };
      }

      const ageInDays = utcDay(now()) - utcDay(new Date(order.purchasedAt));
      if (ageInDays >= returnWindowDays) {
        return { status: 422, body: { error: "The return window is closed." } };
      }

      const request = { id: `RET-${returns.length + 1}`, orderId, reason };
      returns.push(request);
      return { status: 201, body: request };
    },
  };
}
