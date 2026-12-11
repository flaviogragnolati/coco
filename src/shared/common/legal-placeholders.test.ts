import { describe, expect, it } from "vitest";

import {
	findUnknownPlaceholders,
	formatLegalPercent,
	resolveLegalPlaceholders,
} from "./legal-placeholders";
import { DEFAULT_WEEKLY_CLOSING } from "./weekly-closing";

const values = {
	schedule: DEFAULT_WEEKLY_CLOSING,
	transferDiscountPercent: 10,
};

describe("resolveLegalPlaceholders", () => {
	it("fills the closing, the lead time and the discount", () => {
		expect(
			resolveLegalPlaceholders(
				"Cierran {cierre}. Tarda {plazo_entrega}. Tenés un {descuento_transferencia} de descuento.",
				values,
			),
		).toBe(
			"Cierran los miércoles a las 12. Tarda entre 7 y 10 días. Tenés un 10 % de descuento.",
		);
	});

	it("follows the saved schedule", () => {
		expect(
			resolveLegalPlaceholders("{cierre}, {plazo_entrega}", {
				schedule: {
					closingWeekday: 6,
					closingHour: 18,
					closingMinute: 30,
					deliveryDaysMin: 5,
					deliveryDaysMax: 5,
				},
				transferDiscountPercent: null,
			}),
		).toBe("los sábados a las 18:30, 5 días");
	});

	it("replaces every occurrence and leaves unknown names as written", () => {
		expect(resolveLegalPlaceholders("{cierre} y {cierre} {otro}", values)).toBe(
			"los miércoles a las 12 y los miércoles a las 12 {otro}",
		);
	});
});

describe("formatLegalPercent", () => {
	it("writes the percent with a space and a decimal comma", () => {
		expect(formatLegalPercent(10)).toBe("10 %");
		expect(formatLegalPercent(7.5)).toBe("7,5 %");
		expect(formatLegalPercent(null)).toBe("0 %");
	});
});

describe("findUnknownPlaceholders", () => {
	it("lists each unknown name once", () => {
		expect(
			findUnknownPlaceholders("{cierre} {plazo} {plazo} {descuento}"),
		).toEqual(["plazo", "descuento"]);
	});

	it("is empty when every name is known", () => {
		expect(
			findUnknownPlaceholders(
				"{cierre} {plazo_entrega} {descuento_transferencia}",
			),
		).toEqual([]);
	});
});
