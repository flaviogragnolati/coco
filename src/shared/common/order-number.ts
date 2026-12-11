/**
 * The short number that identifies a submitted order to its customer — the
 * order's own sequential id ("Order number" in CONTEXT.md). The long `ORD-…`
 * code stays for the admin.
 */
export function formatOrderNumber(orderId: number) {
	return `Pedido #${orderId}`;
}

/** What the customer writes in the transfer concept: "COCO-226". */
export function transferReference(orderId: number) {
	return `COCO-${orderId}`;
}

/** How the admin reads an order: the customer's number beside the long code. */
export function formatAdminOrderLabel(order: { id: number; code: string }) {
	return `#${order.id} · ${order.code}`;
}

/**
 * Reads an order number typed into an admin search: "226", "#226", "COCO-226"
 * or "Pedido #226". Anything else is not a number search.
 */
export function parseOrderNumber(term: string) {
	const match = /^(?:pedido\s*)?(?:#|coco-)?\s*(\d{1,9})$/i.exec(term.trim());
	if (!match?.[1]) return null;
	const id = Number(match[1]);
	return id > 0 ? id : null;
}
