import type { CatalogCurrency } from "./catalog.types";
import { formatCurrency } from "./commerce.helpers";

/** Why an admin turns down a declared transfer. */
export const transferRejectionReasons = [
	"amountMismatch",
	"notFound",
	"other",
] as const;

export type TransferRejectionReason = (typeof transferRejectionReasons)[number];

export const transferRejectionReasonLabels: Record<
	TransferRejectionReason,
	string
> = {
	amountMismatch: "El monto no coincide",
	notFound: "No encontramos la transferencia",
	other: "Otro motivo",
};

/**
 * The sentence the customer reads on the order and in the email. It is stored
 * as the attempt's `failureMessage`, so whatever the admin writes under "Otro
 * motivo" is shown to the customer as is.
 */
export function buildTransferRejectionMessage(input: {
	reason: TransferRejectionReason;
	detail: string | null;
	amount: string;
	currency: CatalogCurrency;
}) {
	switch (input.reason) {
		case "amountMismatch":
			return `El monto no coincide con el del pedido (${formatCurrency(input.amount, input.currency)}).`;
		case "notFound":
			return "No encontramos la transferencia.";
		case "other":
			return input.detail ?? "No pudimos verificar la transferencia.";
	}
}
