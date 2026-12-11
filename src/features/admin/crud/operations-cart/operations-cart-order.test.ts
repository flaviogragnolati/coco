import { describe, expect, it } from "vitest";

import {
	paymentMethodLabel,
	readBillingAddress,
	splitCartOrders,
} from "./operations-cart-order";

describe("splitCartOrders", () => {
	it("puts the newest live order on top and the rest in the history", () => {
		const failed = { id: 225, status: "failed" };
		const pending = { id: 226, status: "pending" };
		const old = { id: 200, status: "completed" };

		expect(splitCartOrders([failed, pending, old])).toEqual({
			current: pending,
			history: [failed, old],
		});
	});

	it("has no current order when every order fell through", () => {
		const cancelled = { id: 1, status: "cancelled" };
		expect(splitCartOrders([cancelled])).toEqual({
			current: null,
			history: [cancelled],
		});
	});
});

describe("readBillingAddress", () => {
	it("reads the address checkout stores", () => {
		expect(
			readBillingAddress({
				source: "checkout",
				capturedAt: "2026-12-01T12:00:00.000Z",
				address: {
					id: 4,
					line1: "Gobernador Paz 1240",
					line2: "Depto 3",
					city: "Ushuaia",
					state: "Tierra del Fuego",
					postalCode: "9410",
					country: "Argentina",
				},
			}),
		).toEqual({
			address: "Gobernador Paz 1240, Depto 3",
			city: "Ushuaia, Tierra del Fuego, 9410",
		});
	});

	it("leaves an unknown shape to the technical section", () => {
		expect(readBillingAddress(null)).toBeNull();
		expect(readBillingAddress({ street: "Sin formato" })).toBeNull();
		expect(readBillingAddress({ address: { line1: "Sin ciudad" } })).toBeNull();
	});
});

describe("paymentMethodLabel", () => {
	it("names the provider the customer chose", () => {
		const paymentMethod = { details: "Transferencia bancaria" };
		expect(paymentMethodLabel({ provider: "external", paymentMethod })).toBe(
			"Transferencia",
		);
		expect(paymentMethodLabel({ provider: "mercadopago", paymentMethod })).toBe(
			"Mercado Pago",
		);
		expect(paymentMethodLabel({ provider: "mock", paymentMethod })).toBe(
			"Transferencia bancaria",
		);
	});
});
