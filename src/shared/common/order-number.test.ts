import { expect, test } from "vitest";

import {
	formatAdminOrderLabel,
	formatOrderNumber,
	parseOrderNumber,
	transferReference,
} from "./order-number";

test("customers read the order id as a short number", () => {
	expect(formatOrderNumber(226)).toBe("Pedido #226");
});

test("the transfer reference is built from the same number", () => {
	expect(transferReference(226)).toBe("COCO-226");
});

test("the admin reads the short number beside the long code", () => {
	expect(
		formatAdminOrderLabel({ id: 226, code: "ORD-1796406608701-d0ca1330" }),
	).toBe("#226 · ORD-1796406608701-d0ca1330");
});

test("an admin can search an order by how the customer quotes it", () => {
	for (const term of [
		"226",
		"#226",
		"COCO-226",
		"coco-226",
		"Pedido #226",
		" 226 ",
	]) {
		expect(parseOrderNumber(term)).toBe(226);
	}
	for (const term of ["", "ORD-226", "22a", "0", "#"]) {
		expect(parseOrderNumber(term)).toBeNull();
	}
});
