import type { Order } from "../src/returns.js";

const form = document.querySelector<HTMLFormElement>("#return-form")!;
const submit = form.querySelector<HTMLButtonElement>("button")!;
const result = document.querySelector<HTMLParagraphElement>("#result")!;
const demoDate = document.querySelector<HTMLParagraphElement>("#demo-date")!;
const orders = document.querySelector<HTMLTableSectionElement>("#orders")!;

async function loadSampleOrders() {
  try {
    const response = await fetch("/api/orders");
    if (!response.ok) throw new Error("Sample orders are unavailable.");
    const data: { today: string; orders: Order[] } = await response.json();
    demoDate.textContent = `Demo date: ${data.today}`;
    for (const order of data.orders) {
      const row = orders.insertRow();
      row.insertCell().textContent = order.id;
      row.insertCell().textContent = order.purchasedAt.slice(0, 10);
    }
  } catch {
    demoDate.textContent = "Sample orders are unavailable.";
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (submit.disabled) return;
  const data = Object.fromEntries(new FormData(form));
  submit.disabled = true;
  result.textContent = "";
  try {
    const response = await fetch("/api/returns", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const body: { id?: string; error?: string } = await response.json();
    result.dataset.error = String(!response.ok);
    result.textContent = response.ok ? `Return submitted: ${body.id}` : (body.error ?? "Unable to submit the return.");
    if (response.ok) form.reset();
  } catch {
    result.dataset.error = "true";
    result.textContent = "Unable to submit the return. Try again.";
  } finally {
    submit.disabled = false;
  }
});

void loadSampleOrders();
