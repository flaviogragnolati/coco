import type {
	CatalogClientTerms,
	CatalogProductUnit,
} from "~/shared/common/catalog.types";
import {
	formatQuantity,
	getStepQuantity,
	isFixedQuantity,
	type ProductPresentation,
} from "~/shared/common/commerce.helpers";

/**
 * What the card shows beside and under its price: the cart button while the
 * product is out of the cart; once in, a stepper, or the quantity with a ✕
 * when the terms allow a single one.
 */
export type CompactPurchaseView = "add" | "stepper" | "fixed";

export function getCompactPurchaseView(
	terms: CatalogClientTerms,
	inCartQuantity: string | null,
): CompactPurchaseView {
	if (inCartQuantity === null) return "add";
	return isFixedQuantity(terms) ? "fixed" : "stepper";
}

/**
 * Accessible names for the compact card's controls, and its announcement once
 * the product leaves the order. Each one names the product, because a screen
 * reader moving through the grid hears the button alone.
 */
export function getCompactPurchaseLabels(
	name: string,
	terms: Pick<CatalogClientTerms, "step" | "moq">,
	unit: CatalogProductUnit,
	presentation: ProductPresentation,
) {
	const step = formatQuantity(getStepQuantity(terms), unit, {
		presentationContainer: presentation.presentationContainer,
		presentationSize: null,
	});
	return {
		add: `Agregar ${name} al carrito`,
		increment: `Agregar ${step} más de ${name}`,
		decrement: `Restar ${step} de ${name}`,
		remove: `Quitar ${name} del carrito`,
		removed: `Quitaste ${name} del carrito`,
	};
}

export function getCartQuantityAnnouncement(
	quantity: string,
	unit: CatalogProductUnit,
	presentation: ProductPresentation,
) {
	return `Tenés ${formatQuantity(quantity, unit, presentation)} en el carrito`;
}
