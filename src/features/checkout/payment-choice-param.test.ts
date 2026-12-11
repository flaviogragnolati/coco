import { expect, test } from "vitest";

import { readPaymentChoice } from "./payment-choice-param";

test("a link from the order picks the payment method in the cart", () => {
	expect(readPaymentChoice("?pago=transferencia")).toBe("external");
	expect(readPaymentChoice("?pago=mercadopago")).toBe("mercadopago");
	expect(readPaymentChoice("?pago=efectivo")).toBeNull();
	expect(readPaymentChoice("")).toBeNull();
});
