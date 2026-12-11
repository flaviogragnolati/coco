import { describe, expect, it } from "vitest";

import {
	formatAttemptRefs,
	reconcileUnavailableReason,
	reportedBeforeClosing,
} from "./payment.mappers";

describe("reportedBeforeClosing", () => {
	const closing = new Date("2026-12-09T15:00:00.000Z");

	it("flags a transfer reported up to the closing", () => {
		expect(
			reportedBeforeClosing(new Date("2026-12-08T20:00:00Z"), closing),
		).toBe(true);
		expect(reportedBeforeClosing(closing, closing)).toBe(true);
	});

	it("leaves later reports and unreported ones alone", () => {
		expect(
			reportedBeforeClosing(new Date("2026-12-09T15:00:01Z"), closing),
		).toBe(false);
		expect(reportedBeforeClosing(null, closing)).toBe(false);
	});
});

describe("formatAttemptRefs on a transfer", () => {
	it("shows the receipt the customer reported", () => {
		expect(
			formatAttemptRefs({
				providerPaymentId: null,
				providerPreferenceId: null,
				declaredReceiptReference: "0012345678",
			}),
		).toEqual([{ label: "Comprobante", value: "0012345678" }]);
	});
});

describe("formatAttemptRefs", () => {
	it("labels both ids with the payment first", () => {
		expect(
			formatAttemptRefs({
				providerPaymentId: "pay-1",
				providerPreferenceId: "pref-1",
			}),
		).toEqual([
			{ label: "Pago", value: "pay-1" },
			{ label: "Preferencia", value: "pref-1" },
		]);
	});

	it("shows only the preference before the buyer pays", () => {
		expect(
			formatAttemptRefs({
				providerPaymentId: null,
				providerPreferenceId: "pref-1",
			}),
		).toEqual([{ label: "Preferencia", value: "pref-1" }]);
	});

	it("returns nothing without ids", () => {
		expect(
			formatAttemptRefs({
				providerPaymentId: null,
				providerPreferenceId: null,
			}),
		).toEqual([]);
	});
});

describe("reconcileUnavailableReason", () => {
	it("allows reconciling once a payment id exists", () => {
		expect(reconcileUnavailableReason({ providerPaymentId: "pay-1" })).toBe(
			null,
		);
	});

	it("explains the missing payment id", () => {
		expect(reconcileUnavailableReason({ providerPaymentId: null })).toBe(
			"Sin id de pago de Mercado Pago: el comprador todavía no pagó esta preferencia. El id llega con el webhook del pago.",
		);
	});
});
