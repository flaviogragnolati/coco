import type {
	CatalogClientTerms,
	CatalogProductUnit,
} from "~/shared/common/catalog.types";
import {
	formatQuantity,
	getStepQuantity,
	type ProductPresentation,
} from "~/shared/common/commerce.helpers";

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
