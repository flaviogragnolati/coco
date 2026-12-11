import { expect, test } from "vitest";

import {
	customerNoticeDetail,
	customerNoticeReason,
	customerTrackingEventLabelMap,
	foldUserTrackingStages,
	isOutboundPackagedEvent,
	trackingEventLabelMap,
	userTrackingNoticeKindByEventType,
	userTrackingStageByEventType,
	userTrackingStageForEvent,
} from "./tracking-display";

test("an exception carries the admin reason", () => {
	expect(
		customerNoticeReason("fulfillmentException", { reason: "Camión demorado" }),
	).toBe("Camión demorado");
});

test("a delivery change shows the admin reason verbatim", () => {
	expect(
		customerNoticeReason("deliveryPreferenceChanged", {
			reason: "  La dirección queda fuera de la zona de reparto. ",
		}),
	).toBe("La dirección queda fuera de la zona de reparto.");
});

test("a delivery change is an info notice, never a stage", () => {
	expect(userTrackingNoticeKindByEventType.deliveryPreferenceChanged).toBe(
		"info",
	);
	expect(
		userTrackingStageByEventType.deliveryPreferenceChanged,
	).toBeUndefined();
});

test("a delivery change notice states what it changed from and to", () => {
	expect(
		customerNoticeDetail("deliveryPreferenceChanged", {
			before: { mode: "homeDelivery" },
			after: { mode: "pickupPoint", pickupPointName: "Centro" },
		}),
	).toBe("A domicilio → Punto de retiro · Centro");
	expect(
		customerNoticeDetail("deliveryPreferenceChanged", {
			before: { mode: null },
			after: { mode: "homeDelivery" },
		}),
	).toBe("A domicilio");
	expect(
		customerNoticeDetail("deliveryPreferenceChanged", {
			before: { mode: "homeDelivery" },
			after: { mode: "homeDelivery" },
		}),
	).toBe("A domicilio, en otra dirección");
	expect(
		customerNoticeDetail("fulfillmentException", { reason: "x" }),
	).toBeUndefined();
});

test("a post-allocation roll over reads what cut it, never the composed reason", () => {
	expect(
		customerNoticeReason("rolledOverPostAllocation", {
			supplierOrderId: "3",
			supplierOrderCode: "SO-1",
			reason: "Confirmacion parcial del proveedor en la linea LITEM-1",
		}),
	).toBe("El proveedor no confirmó toda la cantidad pedida.");
	expect(
		customerNoticeReason("rolledOverPostAllocation", {
			shipmentId: "5",
			supplierOrderId: "3",
			reason: "Faltante en recepcion del envio SHP-1: caja rota",
		}),
	).toBe("Llegó menos mercadería de la que pedimos al proveedor.");
	expect(
		customerNoticeReason("rolledOverPostAllocation", {
			packageId: "7",
			reason: "Baja de paquete PKG-7: Mercadería perdida",
		}),
	).toBe("Hubo un problema con el paquete que llevaba tu producto.");
});

test("a roll over without a known reference shows no reason", () => {
	expect(
		customerNoticeReason("rolledOverPostAllocation", { reason: "x" }),
	).toBeUndefined();
	expect(
		customerNoticeReason("rolledOverPreAllocation", {
			reason: "Sin termino de proveedor vigente para Yerba",
		}),
	).toBeUndefined();
});

// Same `rollover` notice kind, but the reason is an internal operator note.
test("a roll over resolution and an operation compensation never carry a reason", () => {
	expect(
		customerNoticeReason("rollOverResolved", { reason: "Cerrado a mano" }),
	).toBeUndefined();
	expect(
		customerNoticeReason("excludedFromOperation", {
			reason: "Reejecucion de la operacion OP-1",
		}),
	).toBeUndefined();
});

test("resolved, info and quantity notices never carry a reason", () => {
	for (const eventType of [
		"exceptionResolved",
		"arrivedAtPickupPoint",
		"cartItemQuantityChanged",
	] as const) {
		expect(customerNoticeReason(eventType, { reason: "x" })).toBeUndefined();
	}
});

test("missing, blank or non-string reasons are dropped", () => {
	expect(customerNoticeReason("fulfillmentException", null)).toBeUndefined();
	expect(customerNoticeReason("fulfillmentException", {})).toBeUndefined();
	expect(
		customerNoticeReason("fulfillmentException", { reason: "  " }),
	).toBeUndefined();
	expect(
		customerNoticeReason("fulfillmentException", { reason: 3 }),
	).toBeUndefined();
});

test("customer event labels never call the open cart a pedido; admin keeps its own", () => {
	expect(customerTrackingEventLabelMap.addedToCart).toBe(
		"Producto agregado al carrito",
	);
	expect(trackingEventLabelMap.addedToCart).toBe(
		"Producto agregado al carrito",
	);
});

test("customers read a plain roll over title; admin keeps the allocation stage", () => {
	expect(customerTrackingEventLabelMap.rolledOverPreAllocation).toBe(
		"Reprogramado",
	);
	expect(customerTrackingEventLabelMap.rolledOverPostAllocation).toBe(
		"Reprogramado",
	);
	expect(trackingEventLabelMap.rolledOverPostAllocation).toBe(
		"Reprogramado después de la asignación",
	);
	for (const label of Object.values(customerTrackingEventLabelMap)) {
		expect(label).not.toMatch(/asignaci/i);
	}
});

const inbound = { leg: "inbound", shipmentId: "7" };
const outbound = { leg: "outbound", packageId: "12" };

test.each([
	["submittedToOrder", {}, "awaitingClosing"],
	["includedInOperation", {}, "supplier"],
	["allocatedToLotItem", {}, "supplier"],
	["includedInSupplierOrder", {}, "supplier"],
	["supplierConfirmed", {}, "supplier"],
	["packaged", inbound, "carrier"],
	["movedInInternalShipment", {}, "shipping"],
	["receivedAtWarehouse", {}, "preparing"],
	["packaged", outbound, "ready"],
	["movedInEndUserShipment", {}, "ready"],
	["delivered", {}, "delivery"],
] as const)("%s (%j) reaches the %s stage", (eventType, metadata, stage) => {
	expect(userTrackingStageForEvent(eventType, metadata)).toBe(stage);
});

test.each([
	"arrivedAtPickupPoint",
	"fulfillmentException",
	"rolledOverPostAllocation",
	"cartItemCancelled",
	"cartItemQuantityChanged",
] as const)("%s stays a notice, never a stage", (eventType) => {
	expect(userTrackingStageForEvent(eventType, {})).toBeUndefined();
});

test("a packaged event without a leg is told apart by its producer", () => {
	// registerDispatch names its shipment; a fractionation names only the package.
	expect(isOutboundPackagedEvent({ shipmentId: "7", packageId: "3" })).toBe(
		false,
	);
	expect(isOutboundPackagedEvent({ packageId: "12", packageName: "Ana" })).toBe(
		true,
	);
	expect(isOutboundPackagedEvent(null)).toBe(false);
});

test("the payment reaches waiting for the closing, with the order confirmed", () => {
	const fold = foldUserTrackingStages([
		{ eventType: "submittedToOrder", metadata: {} },
	]);

	expect(fold.current).toBe("awaitingClosing");
	expect(fold.latest.get("submitted")).toBe(fold.latest.get("awaitingClosing"));
});

test("an outbound packaging after the warehouse arrival is ready to deliver, not with the carrier", () => {
	const fold = foldUserTrackingStages([
		{ eventType: "submittedToOrder", metadata: {} },
		{ eventType: "supplierConfirmed", metadata: {} },
		{ eventType: "packaged", metadata: inbound },
		{ eventType: "movedInInternalShipment", metadata: {} },
		{ eventType: "receivedAtWarehouse", metadata: {} },
		{ eventType: "packaged", metadata: outbound },
	]);

	expect(fold.current).toBe("ready");
	expect(fold.latest.get("carrier")?.metadata).toBe(inbound);
});

test("nothing reached, no stage", () => {
	expect(foldUserTrackingStages([]).current).toBeNull();
});
