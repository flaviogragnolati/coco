import { expect, test } from "vitest";

import { buildTransferRejectionMessage } from "./transfer-rejection";

test("each reason tells the customer what went wrong", () => {
	const base = { detail: null, amount: "42570", currency: "ARS" as const };

	expect(
		buildTransferRejectionMessage({ ...base, reason: "amountMismatch" }),
	).toMatch(/^El monto no coincide con el del pedido \(\$\s?42\.570\)\.$/);
	expect(buildTransferRejectionMessage({ ...base, reason: "notFound" })).toBe(
		"No encontramos la transferencia.",
	);
	expect(
		buildTransferRejectionMessage({
			...base,
			reason: "other",
			detail: "La cuenta de origen no es tuya.",
		}),
	).toBe("La cuenta de origen no es tuya.");
});
