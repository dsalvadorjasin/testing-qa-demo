import type { Order } from "./returns.js";

export const demoDate = "2026-06-30";
export const demoNow = () => new Date(`${demoDate}T15:00:00Z`);

export const demoOrders: readonly Order[] = [
  { id: "ORD-1001", purchasedAt: "2026-06-20T09:30:00Z" },
  { id: "ORD-1002", purchasedAt: "2026-05-31T09:30:00Z" },
  { id: "ORD-1003", purchasedAt: "2026-05-30T09:30:00Z" },
  { id: "ORD-1004", purchasedAt: "2026-05-30T23:45:00Z" },
];
