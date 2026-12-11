import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";

import {
	CartTechnicalSection,
	CurrentOrderSection,
	OrderHistorySection,
} from "./operations-cart-orders";

const createdAt = new Date("2026-12-08T13:00:00.000Z");

const transfer = {
	id: 249,
	amount: "47300",
	currency: "ARS",
	status: "pending",
	provider: "external",
	declaredReceiptReference: "0012345678",
	declaredReceiptAt: createdAt,
	externalTransactionId: null,
	completedAt: null,
	createdAt,
	updatedAt: createdAt,
	paymentMethod: { id: 2, type: "bank_transfer", details: "Transferencia" },
} as const;

const order = {
	id: 226,
	code: "ORD-LARGO-226",
	status: "pending",
	billingAddressSnapshot: {
		source: "checkout",
		capturedAt: createdAt.toISOString(),
		address: { line1: "Gobernador Paz 1240", city: "Ushuaia" },
	},
	shippingAddressSnapshot: null,
	deliveryPreference: null,
	pickupPointSnapshot: null,
	createdAt,
	updatedAt: createdAt,
	items: [
		{
			id: 1,
			sourceCartItemId: 901,
			quantity: "2",
			productSnapshot: {
				product: { id: 7, name: "Aceite de oliva", unit: "unit" },
			},
			priceSnapshot: null,
			createdAt,
			updatedAt: createdAt,
		},
	],
	transactions: [
		transfer,
		{ ...transfer, id: 248, status: "failed", declaredReceiptReference: null },
	],
} as const;

type Order = Parameters<typeof CurrentOrderSection>[0]["order"];

test("the current order reads like the customer's, without raw ids or JSON", () => {
	const html = renderToStaticMarkup(
		<>
			<CurrentOrderSection
				customerName="Ana Pérez"
				mailSummaries={new Map()}
				order={order as unknown as Order}
			/>
			<OrderHistorySection
				current={order as unknown as Order}
				history={[]}
				mailSummaries={new Map()}
			/>
			<CartTechnicalSection orders={[order as unknown as NonNullable<Order>]} />
		</>,
	);

	expect(html).toContain("#226 · ORD-LARGO-226");
	expect(html).toContain("Aceite de oliva");
	expect(html).toContain("0012345678");
	expect(html).toContain("Gobernador Paz 1240");
	expect(html).toContain("Ana Pérez");
	expect(html).toContain("Historial (1)");
	expect(html).toContain("Datos técnicos (JSON)");
	expect(html).not.toContain("Ítem #");
	expect(html).not.toContain("#901");
	expect(html).not.toContain("capturedAt");
});
