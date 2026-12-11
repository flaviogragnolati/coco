import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";

import { CompactPurchase, type CompactPurchaseProps } from "./compact-purchase";

const noop = () => undefined;

const props: CompactPurchaseProps = {
	name: "Almendra",
	terms: {
		id: 1,
		moq: "0.5",
		moqPrice: "5000",
		step: "0.5",
		stepPrice: "5000",
		max: null,
		unitPrice: "10000",
		marketPrice: null,
		discountPercent: null,
		currency: "ARS",
		fromDate: new Date("2026-12-01T00:00:00.000Z"),
		toDate: null,
	},
	unit: "kg",
	presentation: { presentationContainer: null, presentationSize: null },
	inCartQuantity: null,
	onAdd: noop,
	onQuantityChange: noop,
	onRemove: noop,
};

test("out of the cart, a round cart button names the product and no stepper shows", () => {
	const html = renderToStaticMarkup(<CompactPurchase {...props} />);

	expect(html).toContain('aria-label="Agregar Almendra al carrito"');
	expect(html).not.toContain("Restar");
	expect(html).not.toContain(">Agregar<");
});

test("in the cart, the stepper takes over and the cart button goes", () => {
	const html = renderToStaticMarkup(
		<CompactPurchase {...props} inCartQuantity="0.5" />,
	);

	expect(html).not.toContain('aria-label="Agregar Almendra al carrito"');
	// At the minimum the "−" is the trash can that takes it out.
	expect(html).toContain('aria-label="Quitar Almendra del carrito"');
	expect(html).toContain('aria-label="Agregar 0,5 kg más de Almendra"');
});
