/**
 * How the cart sheet reads a cart's orders and payments: the order still in
 * play on top, everything that fell through folded away as history (#143).
 */

const CLOSED_ORDER_STATUSES = new Set(["cancelled", "failed"]);
const CLOSED_PAYMENT_STATUSES = new Set(["cancelled", "failed"]);

/**
 * The order the cart is living through — the newest one that was neither
 * cancelled nor failed — and the rest, newest first.
 */
export function splitCartOrders<T extends { status: string }>(
	orders: readonly T[],
): { current: T | null; history: T[] } {
	const current =
		orders.find((order) => !CLOSED_ORDER_STATUSES.has(order.status)) ?? null;
	return {
		current,
		history: orders.filter((order) => order !== current),
	};
}

/** A payment still worth reading on the current order, not a dead attempt. */
export function isLivePayment(transaction: { status: string }) {
	return !CLOSED_PAYMENT_STATUSES.has(transaction.status);
}

/** "Transferencia" or "Mercado Pago" before the raw method details. */
export function paymentMethodLabel(transaction: {
	provider: string;
	paymentMethod: { details: string };
}) {
	if (transaction.provider === "external") return "Transferencia";
	if (transaction.provider === "mercadopago") return "Mercado Pago";
	return transaction.paymentMethod.details;
}

export type BillingAddressView = {
	address: string;
	city: string;
};

function readText(record: Record<string, unknown>, key: string) {
	const value = record[key];
	return typeof value === "string" && value.trim().length > 0
		? value.trim()
		: null;
}

/**
 * The billing snapshot as fields. Checkout stores `{ address: { line1, … } }`
 * (it mirrors the shipping address); anything else returns null and is left
 * to the technical section.
 */
export function readBillingAddress(
	snapshot: unknown,
): BillingAddressView | null {
	if (typeof snapshot !== "object" || snapshot === null) return null;
	const address = (snapshot as Record<string, unknown>).address;
	if (typeof address !== "object" || address === null) return null;
	const fields = address as Record<string, unknown>;

	const line1 = readText(fields, "line1");
	const city = readText(fields, "city");
	if (!line1 || !city) return null;

	const line2 = readText(fields, "line2");
	const state = readText(fields, "state");
	const postalCode = readText(fields, "postalCode");

	return {
		address: line2 ? `${line1}, ${line2}` : line1,
		city: [city, state, postalCode].filter(Boolean).join(", "),
	};
}
