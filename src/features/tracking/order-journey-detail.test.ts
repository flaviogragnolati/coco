import { expect, test } from "vitest";

import { DEFAULT_WEEKLY_CLOSING } from "~/shared/common/weekly-closing";
import {
	describeJourneyStage,
	type JourneyStageDetailInput,
	readJourneyDetailFacts,
} from "./order-journey-detail";

// Wednesday 09/12/2026 at 10:00 in Argentina; the closing is Wednesday 12:00.
const paidAt = new Date("2026-12-09T13:00:00.000Z");
const closing = {
	now: new Date("2026-12-09T14:00:00.000Z"),
	schedule: DEFAULT_WEEKLY_CLOSING,
};

const base: JourneyStageDetailInput = {
	stageKey: null,
	supplierConfirmed: false,
	paidAt,
	closing,
	delivery: null,
	arrivedAtPickupPoint: false,
};

const pickupPoint = {
	mode: "pickupPoint" as const,
	label: "Punto de retiro",
	place: "Centro, San Martín 100, Ushuaia",
	hours: "Lun a vie 10 a 18 h",
	instructions: null,
	googleMapsUrl: null,
};

test("before the closing, the payment joins that closing's purchase", () => {
	expect(describeJourneyStage({ ...base, stageKey: "awaitingClosing" })).toBe(
		"Entra en la compra del miércoles 09/12 a las 12.",
	);
});

test("once that closing passed, it says the purchase closed and the supplier order is under way", () => {
	expect(
		describeJourneyStage({
			...base,
			stageKey: "awaitingClosing",
			closing: { ...closing, now: new Date("2026-12-09T16:00:00.000Z") },
		}),
	).toBe(
		"Cerró la compra del miércoles 09/12 a las 12. Estamos haciendo el pedido al proveedor.",
	);
});

test("without the closing schedule, the line names no date", () => {
	expect(
		describeJourneyStage({
			...base,
			stageKey: "awaitingClosing",
			closing: null,
		}),
	).toBe("Entra en la próxima compra semanal.");
});

test("the supplier stage tells waiting for the supplier from its confirmation", () => {
	expect(describeJourneyStage({ ...base, stageKey: "supplier" })).toBe(
		"Hicimos la compra y esperamos que el proveedor la confirme.",
	);
	expect(
		describeJourneyStage({
			...base,
			stageKey: "supplier",
			supplierConfirmed: true,
		}),
	).toBe("El proveedor confirmó tu compra y está preparando el envío.");
});

test.each([
	["submitted", "Tu pago está acreditado."],
	["carrier", "El proveedor entregó la mercadería al camión."],
	["shipping", "Tu pedido viaja de Buenos Aires a Ushuaia."],
	["preparing", "Llegó a Ushuaia y lo estamos armando."],
] as const)("%s reads «%s»", (stageKey, line) => {
	expect(describeJourneyStage({ ...base, stageKey })).toBe(line);
});

test("ready to deliver follows the delivery the customer chose", () => {
	expect(
		describeJourneyStage({
			...base,
			stageKey: "ready",
			delivery: { ...pickupPoint, mode: "homeDelivery", hours: null },
		}),
	).toBe("Lo llevamos a tu casa.");
	expect(
		describeJourneyStage({ ...base, stageKey: "ready", delivery: pickupPoint }),
	).toBe(
		"Lo llevamos a Centro, San Martín 100, Ushuaia. Te avisamos cuando llegue.",
	);
	expect(
		describeJourneyStage({
			...base,
			stageKey: "ready",
			delivery: pickupPoint,
			arrivedAtPickupPoint: true,
		}),
	).toBe(
		"Ya podés retirarlo en Centro, San Martín 100, Ushuaia · Lun a vie 10 a 18 h.",
	);
});

test("delivered, or nothing reached yet, has no line", () => {
	expect(describeJourneyStage({ ...base, stageKey: "delivery" })).toBeNull();
	expect(describeJourneyStage(base)).toBeNull();
});

test("the timelines say whether the supplier confirmed and the order reached the point", () => {
	expect(
		readJourneyDetailFacts([
			{
				cartItemId: 1,
				stages: [
					{
						key: "supplier",
						label: "Confirmación del proveedor",
						description: "",
						status: "completed",
						eventType: "supplierConfirmed",
					},
				],
				notices: [
					{
						eventType: "arrivedAtPickupPoint",
						kind: "info",
						label: "Disponible para retirar",
						createdAt: "2026-12-20T12:00:00.000Z",
					},
				],
			},
			undefined,
		]),
	).toEqual({ supplierConfirmed: true, arrivedAtPickupPoint: true });
});
