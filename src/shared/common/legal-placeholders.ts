import {
	formatClosingTime,
	formatDeliveryLeadTimeBetween,
	type WeeklyClosingSchedule,
	weekdayPlural,
} from "./weekly-closing";

/**
 * The values a legal document can name in braces (ADR 0009), so the closing,
 * the lead time and the discount are written once and the text follows them.
 */
export const LEGAL_PLACEHOLDERS = [
	{ key: "cierre", example: "los miércoles a las 12" },
	{ key: "plazo_entrega", example: "entre 7 y 10 días" },
	{ key: "descuento_transferencia", example: "10 %" },
] as const;

export type LegalPlaceholderKey = (typeof LEGAL_PLACEHOLDERS)[number]["key"];

export type LegalPlaceholderValues = {
	schedule: WeeklyClosingSchedule;
	/** Null when transfers carry no discount. */
	transferDiscountPercent: number | null;
};

const PLACEHOLDER_PATTERN = /\{([a-z_]+)\}/g;
const KNOWN_KEYS = new Set<string>(LEGAL_PLACEHOLDERS.map(({ key }) => key));

/** "10 %", "7,5 %", "0 %". */
export function formatLegalPercent(percent: number | null) {
	const value = percent ?? 0;
	return `${value.toLocaleString("es-AR", { maximumFractionDigits: 2 })} %`;
}

function placeholderValue(
	key: LegalPlaceholderKey,
	values: LegalPlaceholderValues,
) {
	switch (key) {
		case "cierre":
			return `los ${weekdayPlural(values.schedule.closingWeekday)} ${formatClosingTime(values.schedule)}`;
		case "plazo_entrega":
			return formatDeliveryLeadTimeBetween(values.schedule);
		case "descuento_transferencia":
			return formatLegalPercent(values.transferDiscountPercent);
	}
}

/** The body with every known placeholder replaced; unknown ones stay as written. */
export function resolveLegalPlaceholders(
	body: string,
	values: LegalPlaceholderValues,
) {
	return body.replace(PLACEHOLDER_PATTERN, (match, key: string) =>
		KNOWN_KEYS.has(key)
			? placeholderValue(key as LegalPlaceholderKey, values)
			: match,
	);
}

/** Braced names the body uses that no placeholder defines, each once. */
export function findUnknownPlaceholders(body: string) {
	const unknown = new Set<string>();
	for (const [, key] of body.matchAll(PLACEHOLDER_PATTERN)) {
		if (key && !KNOWN_KEYS.has(key)) unknown.add(key);
	}
	return [...unknown];
}
