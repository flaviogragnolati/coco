/**
 * `/cart?pago=transferencia` opens "Finalizar" with that method chosen, so a
 * link from the order can lead straight to paying another way.
 */
export const PAYMENT_CHOICE_PARAM = "pago";

const providerByChoice: Record<string, string> = {
	transferencia: "external",
	mercadopago: "mercadopago",
};

/** The provider a `?pago=` value asks for, or null when it names none. */
export function readPaymentChoice(search: string) {
	const value = new URLSearchParams(search).get(PAYMENT_CHOICE_PARAM);
	return value ? (providerByChoice[value] ?? null) : null;
}
