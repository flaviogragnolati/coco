import {
	type DeliveryChoice,
	describeDeliveryChoice,
} from "./delivery-display";

export const trackingEventTypes = [
	"addedToCart",
	"submittedToOrder",
	"cartItemQuantityChanged",
	"cartItemRemoved",
	"cartItemCancelled",
	"fulfillmentException",
	"exceptionResolved",
	"includedInOperation",
	"allocatedToLotItem",
	"includedInSupplierOrder",
	"supplierConfirmed",
	"packaged",
	"movedInInternalShipment",
	"receivedAtWarehouse",
	"movedInEndUserShipment",
	"arrivedAtPickupPoint",
	"delivered",
	"rolledOverPreAllocation",
	"rolledOverPostAllocation",
	"rollOverResolved",
	"excludedFromOperation",
	"deliveryPreferenceChanged",
] as const;

export const trackingEventSources = [
	"user",
	"admin",
	"system",
	"supplier",
	"carrier",
	"external_api",
] as const;

export const userTrackingStageKeys = [
	"submitted",
	"awaitingClosing",
	"supplier",
	"carrier",
	"shipping",
	"preparing",
	"ready",
	"delivery",
] as const;

export const userTrackingNoticeKinds = [
	"exception",
	"resolved",
	"rollover",
	"cancelled",
	"quantity",
	// Neutral-good progress that is not a stage of its own. The other five all
	// signal a deviation, so a pickup-point arrival had nowhere to land without it:
	// `resolved` means "an exception was resolved", and an arrival resolves nothing.
	"info",
] as const;

export type TrackingEventType = (typeof trackingEventTypes)[number];
export type TrackingEventSource = (typeof trackingEventSources)[number];
export type UserTrackingStageKey = (typeof userTrackingStageKeys)[number];
export type UserTrackingNoticeKind = (typeof userTrackingNoticeKinds)[number];

export const trackingEventLabelMap: Record<TrackingEventType, string> = {
	addedToCart: "Producto agregado al carrito",
	submittedToOrder: "Pedido confirmado",
	cartItemQuantityChanged: "Cantidad actualizada",
	cartItemRemoved: "Producto removido",
	cartItemCancelled: "Producto cancelado",
	fulfillmentException: "Incidencia de fulfillment",
	exceptionResolved: "Incidencia resuelta",
	includedInOperation: "Incluido en operacion",
	allocatedToLotItem: "Asignado a lote de proveedor",
	includedInSupplierOrder: "Pedido al proveedor",
	supplierConfirmed: "Confirmado por proveedor",
	packaged: "Empaquetado",
	movedInInternalShipment: "En envio interno",
	receivedAtWarehouse: "Recibido en deposito",
	movedInEndUserShipment: "En envio al cliente",
	arrivedAtPickupPoint: "Disponible para retirar",
	delivered: "Entregado",
	rolledOverPreAllocation: "Reprogramado antes de la asignación",
	rolledOverPostAllocation: "Reprogramado después de la asignación",
	rollOverResolved: "Rollover resuelto",
	excludedFromOperation: "Excluido de la operación",
	deliveryPreferenceChanged: "Cambiamos tu entrega",
};

/** The customer never reads internal stages such as the allocation; admin wording stays in the map above. */
export const customerTrackingEventLabelMap: Record<TrackingEventType, string> =
	{
		...trackingEventLabelMap,
		rolledOverPreAllocation: "Reprogramado",
		rolledOverPostAllocation: "Reprogramado",
	};

export const trackingSourceLabelMap: Record<TrackingEventSource, string> = {
	user: "Usuario",
	admin: "Admin",
	system: "Sistema",
	supplier: "Proveedor",
	carrier: "Carrier",
	external_api: "API externa",
};

export const userTrackingStageDefinitions: Array<{
	key: UserTrackingStageKey;
	label: string;
	description: string;
}> = [
	{
		key: "submitted",
		label: "Pedido confirmado",
		description: "Recibimos tu pago y tu pedido quedó confirmado.",
	},
	{
		key: "awaitingClosing",
		label: "Esperando el cierre",
		description: "Tu pedido espera el cierre semanal para entrar en la compra.",
	},
	{
		key: "supplier",
		label: "Confirmación del proveedor",
		description: "Le compramos al proveedor y esperamos que confirme.",
	},
	{
		key: "carrier",
		label: "En manos del transporte",
		description: "El proveedor entregó la mercadería al camión.",
	},
	{
		key: "shipping",
		label: "En viaje",
		description: "Tu pedido viaja de Buenos Aires a Ushuaia.",
	},
	{
		key: "preparing",
		label: "Preparando tu pedido",
		description: "Llegó a Ushuaia y lo estamos armando.",
	},
	{
		key: "ready",
		label: "Listo para entregar",
		description: "Tu pedido está armado para la entrega que elegiste.",
	},
	{
		key: "delivery",
		label: "Entregado",
		description: "Recibiste tu pedido.",
	},
];

/**
 * The stage an event reaches, when it reaches one. A payment reaches
 * "Esperando el cierre" straight away: "Pedido confirmado" is done the moment
 * it is reached. `packaged` depends on the leg: see `userTrackingStageForEvent`.
 */
export const userTrackingStageByEventType: Partial<
	Record<TrackingEventType, UserTrackingStageKey>
> = {
	submittedToOrder: "awaitingClosing",
	includedInOperation: "supplier",
	allocatedToLotItem: "supplier",
	includedInSupplierOrder: "supplier",
	supplierConfirmed: "supplier",
	packaged: "carrier",
	movedInInternalShipment: "shipping",
	receivedAtWarehouse: "preparing",
	movedInEndUserShipment: "ready",
	delivered: "delivery",
};

/**
 * Whether a `packaged` event belongs to the outbound leg: a fractionation or a
 * promotion packing the customer's own box in Ushuaia, not the supplier's
 * dispatch. Events carry `leg` since QA #140; older ones are told apart by
 * their producer's metadata, the dispatch registration naming its shipment.
 */
export function isOutboundPackagedEvent(metadata: unknown) {
	if (typeof metadata !== "object" || metadata === null) return false;
	const { leg, shipmentId, packageId } = metadata as Record<string, unknown>;
	if (leg === "outbound") return true;
	if (leg === "inbound") return false;
	return shipmentId === undefined && packageId !== undefined;
}

export function userTrackingStageForEvent(
	eventType: TrackingEventType,
	metadata: unknown,
): UserTrackingStageKey | undefined {
	if (eventType === "packaged" && isOutboundPackagedEvent(metadata)) {
		return "ready";
	}
	return userTrackingStageByEventType[eventType];
}

/**
 * The latest event behind each stage an item reached, read in chronological
 * order, and the stage it is at: the furthest one reached. The payment that
 * reaches "Esperando el cierre" is also what confirmed the order.
 */
export function foldUserTrackingStages<
	T extends { eventType: string; metadata: unknown },
>(records: readonly T[]) {
	const latest = new Map<UserTrackingStageKey, T>();
	for (const record of records) {
		const stageKey = userTrackingStageForEvent(
			record.eventType as TrackingEventType,
			record.metadata,
		);
		if (stageKey) latest.set(stageKey, record);
	}
	const awaitingClosing = latest.get("awaitingClosing");
	if (awaitingClosing && !latest.has("submitted")) {
		latest.set("submitted", awaitingClosing);
	}
	const currentIndex = Math.max(
		-1,
		...Array.from(latest.keys()).map((key) =>
			userTrackingStageKeys.indexOf(key),
		),
	);
	return {
		latest,
		currentIndex,
		current: currentIndex >= 0 ? userTrackingStageKeys[currentIndex] : null,
	};
}

export const userTrackingNoticeKindByEventType: Partial<
	Record<TrackingEventType, UserTrackingNoticeKind>
> = {
	fulfillmentException: "exception",
	exceptionResolved: "resolved",
	rolledOverPreAllocation: "rollover",
	rolledOverPostAllocation: "rollover",
	rollOverResolved: "rollover",
	// Compensation returns the item to the queue for the next batch; it is not a
	// cancellation, so it reads as a rollover notice rather than a `cancelled` one.
	excludedFromOperation: "rollover",
	// A notice, never a stage: reaching the pickup point is not the handover, so it
	// is deliberately absent from both stage maps. The customer still has to collect.
	arrivedAtPickupPoint: "info",
	deliveryPreferenceChanged: "info",
	cartItemCancelled: "cancelled",
	cartItemRemoved: "cancelled",
	cartItemQuantityChanged: "quantity",
};

/**
 * A post-allocation roll over's `metadata.reason` is composed from internal codes
 * and admin notes, so the customer reads a fixed sentence per cause instead, keyed
 * by the reference its event carries. Order matters: a shipment roll over also
 * carries `supplierOrderId`.
 */
const postAllocationRollOverReasons = [
	["packageId", "Hubo un problema con el paquete que llevaba tu producto."],
	["shipmentId", "Llegó menos mercadería de la que pedimos al proveedor."],
	["supplierOrderId", "El proveedor no confirmó toda la cantidad pedida."],
] as const;

/** Event types whose dialog asks the admin for a reason the customer will read. */
const verbatimReasonEventTypes: ReadonlySet<TrackingEventType> = new Set([
	"fulfillmentException",
	"deliveryPreferenceChanged",
]);

/**
 * The reason a customer notice may show, if any. Decided by event type, not
 * notice kind: the `rollover` kind also covers a roll over resolution and an
 * operation compensation, whose reasons are internal operator notes. Only an
 * exception and a delivery change show their `metadata.reason` verbatim.
 */
export function customerNoticeReason(
	eventType: TrackingEventType,
	metadata: unknown,
): string | undefined {
	if (typeof metadata !== "object" || metadata === null) return undefined;

	if (eventType === "rolledOverPostAllocation") {
		return postAllocationRollOverReasons.find(([ref]) => ref in metadata)?.[1];
	}
	if (!verbatimReasonEventTypes.has(eventType)) return undefined;

	const reason = (metadata as { reason?: unknown }).reason;
	if (typeof reason !== "string") return undefined;

	return reason.trim() || undefined;
}

function readDeliveryChoice(value: unknown): DeliveryChoice | null {
	if (typeof value !== "object" || value === null) return null;
	const { mode, pickupPointName } = value as Record<string, unknown>;
	if (mode !== null && mode !== "homeDelivery" && mode !== "pickupPoint") {
		return null;
	}
	return {
		mode,
		pickupPointName:
			typeof pickupPointName === "string" ? pickupPointName : undefined,
	};
}

/**
 * The "<antes> → <ahora>" line of a delivery change notice. An order paid before
 * the customer could choose has no "before", so only the new delivery shows.
 */
export function customerNoticeDetail(
	eventType: TrackingEventType,
	metadata: unknown,
): string | undefined {
	if (eventType !== "deliveryPreferenceChanged") return undefined;
	if (typeof metadata !== "object" || metadata === null) return undefined;

	const { before, after } = metadata as Record<string, unknown>;
	const next = readDeliveryChoice(after);
	if (!next) return undefined;

	const previous = readDeliveryChoice(before);
	if (!previous || previous.mode === null) return describeDeliveryChoice(next);
	if (previous.mode === "homeDelivery" && next.mode === "homeDelivery") {
		return "A domicilio, en otra dirección";
	}
	return `${describeDeliveryChoice(previous)} → ${describeDeliveryChoice(next)}`;
}

/**
 * Admin fulfillment journey: the 10 happy-path stages, 1:1 with the happy-path
 * literals of `CartItemFulfillmentStatus`. Deviations (cancellation, rollover,
 * exception) are notices/outcomes, never stages — see `tracking-journey.ts`.
 */
export const adminTrackingStageKeys = [
	"awaitingAggregation",
	"includedInOperation",
	"allocatedToSupplierItem",
	"requestedFromSupplier",
	"supplierConfirmed",
	"packaged",
	"inInternalShipment",
	"atWarehouse",
	"inEndUserShipment",
	"delivered",
] as const;

export type AdminTrackingStageKey = (typeof adminTrackingStageKeys)[number];

export const adminTrackingStageDefinitions: Array<{
	key: AdminTrackingStageKey;
	label: string;
	description: string;
}> = [
	{
		key: "awaitingAggregation",
		label: "Esperando agregacion",
		description: "El pedido fue confirmado y espera entrar en una operacion.",
	},
	{
		key: "includedInOperation",
		label: "En operacion",
		description: "La demanda quedo incluida en una operacion de compra.",
	},
	{
		key: "allocatedToSupplierItem",
		label: "Asignado a lote",
		description: "La demanda fue asignada a una linea de lote de proveedor.",
	},
	{
		key: "requestedFromSupplier",
		label: "Pedido a proveedor",
		description: "El lote fue enviado al proveedor como orden de compra.",
	},
	{
		key: "supplierConfirmed",
		label: "Confirmado",
		description: "El proveedor confirmo la disponibilidad del item.",
	},
	{
		key: "packaged",
		label: "Empaquetado",
		description: "El item fue empaquetado y esta listo para logistica.",
	},
	{
		key: "inInternalShipment",
		label: "Envio interno",
		description: "El paquete viaja hacia el deposito.",
	},
	{
		key: "atWarehouse",
		label: "En deposito",
		description: "El paquete fue recibido en el deposito.",
	},
	{
		key: "inEndUserShipment",
		label: "Envio al cliente",
		description: "El paquete salio en el envio final al cliente.",
	},
	{
		key: "delivered",
		label: "Entregado",
		description: "El item llego a destino.",
	},
];

export const adminTrackingStageByEventType: Partial<
	Record<TrackingEventType, AdminTrackingStageKey>
> = {
	submittedToOrder: "awaitingAggregation",
	includedInOperation: "includedInOperation",
	allocatedToLotItem: "allocatedToSupplierItem",
	includedInSupplierOrder: "requestedFromSupplier",
	supplierConfirmed: "supplierConfirmed",
	packaged: "packaged",
	movedInInternalShipment: "inInternalShipment",
	receivedAtWarehouse: "atWarehouse",
	movedInEndUserShipment: "inEndUserShipment",
	delivered: "delivered",
};
