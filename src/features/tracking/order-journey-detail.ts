/**
 * The one line under the order's current stage: what is happening now, in the
 * customer's words. "Listo para entregar" depends on the delivery the customer
 * chose (ADR 0011); "Esperando el cierre" names the closing the payment joins.
 * No React, no I/O.
 */

import { getNextClosing } from "~/shared/common/date.helpers";
import type { OrderDeliveryView } from "~/shared/common/delivery-display";
import type { UserOrderItemTimeline } from "~/shared/common/tracking.types";
import type { UserTrackingStageKey } from "~/shared/common/tracking-display";
import {
	formatClosingDate,
	type WeeklyClosingSchedule,
} from "~/shared/common/weekly-closing";

export type JourneyStageDetailInput = {
	stageKey: UserTrackingStageKey | null;
	/** The supplier confirmed the purchase: the third stage's latest event. */
	supplierConfirmed: boolean;
	/** When the payment was made; for a transfer, the bank's time. */
	paidAt: Date | null;
	/** Null outside the storefront (the tutorial). */
	closing: { now: Date; schedule: WeeklyClosingSchedule } | null;
	delivery: OrderDeliveryView | null;
	arrivedAtPickupPoint: boolean;
};

function closingLine(
	paidAt: Date | null,
	closing: JourneyStageDetailInput["closing"],
) {
	if (!closing || !paidAt) return "Entra en la próxima compra semanal.";
	const joins = getNextClosing(paidAt, closing.schedule);
	return joins.getTime() <= closing.now.getTime()
		? `Cerró la compra del ${formatClosingDate(joins)}. Estamos haciendo el pedido al proveedor.`
		: `Entra en la compra del ${formatClosingDate(joins)}.`;
}

function readyLine(
	delivery: OrderDeliveryView | null,
	arrivedAtPickupPoint: boolean,
) {
	if (!delivery) return "Te avisamos cuando salga para la entrega.";
	if (delivery.mode === "homeDelivery") return "Lo llevamos a tu casa.";
	const where = delivery.hours
		? `${delivery.place} · ${delivery.hours}`
		: delivery.place;
	return arrivedAtPickupPoint
		? `Ya podés retirarlo en ${where}.`
		: `Lo llevamos a ${delivery.place}. Te avisamos cuando llegue.`;
}

export function describeJourneyStage(
	input: JourneyStageDetailInput,
): string | null {
	switch (input.stageKey) {
		case null:
		case "delivery":
			return null;
		case "submitted":
			return "Tu pago está acreditado.";
		case "awaitingClosing":
			return closingLine(input.paidAt, input.closing);
		case "supplier":
			return input.supplierConfirmed
				? "El proveedor confirmó tu compra y está preparando el envío."
				: "Hicimos la compra y esperamos que el proveedor la confirme.";
		case "carrier":
			return "El proveedor entregó la mercadería al camión.";
		case "shipping":
			return "Tu pedido viaja de Buenos Aires a Ushuaia.";
		case "preparing":
			return "Llegó a Ushuaia y lo estamos armando.";
		case "ready":
			return readyLine(input.delivery, input.arrivedAtPickupPoint);
	}
}

/** What the order's item timelines say for the detail line. */
export function readJourneyDetailFacts(
	timelines: readonly (UserOrderItemTimeline | undefined)[],
) {
	const present = timelines.filter(
		(timeline): timeline is UserOrderItemTimeline => timeline !== undefined,
	);
	return {
		supplierConfirmed: present.some((timeline) =>
			timeline.stages.some(
				(stage) =>
					stage.key === "supplier" && stage.eventType === "supplierConfirmed",
			),
		),
		arrivedAtPickupPoint: present.some((timeline) =>
			timeline.notices.some(
				(notice) => notice.eventType === "arrivedAtPickupPoint",
			),
		),
	};
}
