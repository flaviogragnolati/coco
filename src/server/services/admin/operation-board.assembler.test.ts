import { describe, expect, it } from "vitest";

import { operationBoardSchema } from "~/schemas/admin/operation-board.schemas";
import type { OperationListItem } from "~/shared/common/admin-crud/operation.types";
import type { OperationBoard } from "~/shared/common/admin-crud/operation-board.types";
import type { PackageListItem } from "~/shared/common/admin-crud/package.types";
import type { PaymentAttemptListItem } from "~/shared/common/admin-crud/payment.types";
import type { RollOverListItem } from "~/shared/common/admin-crud/roll-over.types";
import type { ShipmentListItem } from "~/shared/common/admin-crud/shipment.types";
import type { SupplierOrderListItem } from "~/shared/common/admin-crud/supplier-order.types";
import {
	operationAvailableActions,
	packageAvailableActions,
	shipmentAvailableActions,
	supplierOrderAvailableActions,
} from "~/shared/common/fulfillment-transitions";
import {
	assembleOperationBoard,
	BOARD_GROUP_CAP,
	type OperationBoardInput,
} from "./operation-board.assembler";

const day = (n: number) => new Date(Date.UTC(2026, 11, n));

function shipment(
	id: number,
	overrides: Partial<ShipmentListItem> = {},
): ShipmentListItem {
	const base = {
		status: "inTransit" as const,
		type: "internalTransfer" as const,
		deliveryMode: null,
		...overrides,
	};

	return {
		id,
		internalCode: `ENV-${id}`,
		name: `Envío ${id}`,
		trackingCode: null,
		carrierOrder: null,
		packageCount: 2,
		transportedQuantity: "10",
		packagedAllocationQuantity: "10",
		diagnosticCount: 0,
		highestDiagnosticSeverity: null,
		diagnosticMessages: [],
		availableActions: shipmentAvailableActions({
			status: base.status,
			type: base.type,
			deliveryMode: base.deliveryMode,
			packageCount: 2,
			livePackageCount: 2,
		}),
		createdAt: day(1),
		updatedAt: day(2),
		...base,
	};
}

function pkg(
	id: number,
	overrides: Partial<PackageListItem> = {},
): PackageListItem {
	const base = {
		status: "received" as const,
		leg: "inbound" as const,
		shipment: null,
		...overrides,
	};

	return {
		id,
		name: `PAQ-${id}`,
		trackingCode: null,
		packageLineCount: 1,
		packageLineQuantity: "5",
		packagedAllocationQuantity: "5",
		unallocatedQuantity: "0",
		diagnosticCount: 0,
		highestDiagnosticSeverity: null,
		diagnosticMessages: [],
		order: null,
		orderCount: 0,
		availableActions: packageAvailableActions({
			status: base.status,
			leg: base.leg,
			shipmentStatus:
				(base.shipment?.status as ShipmentListItem["status"] | undefined) ??
				null,
			liveLineCount: 1,
			liveLineQuantity: "5",
			fractionableQuantity: base.leg === "inbound" ? "5" : "0",
			distinctCartCount: 2,
		}),
		createdAt: day(1),
		updatedAt: day(2),
		...base,
	};
}

function packageShipment(id: number, status: string) {
	return {
		id,
		name: `Envío ${id}`,
		internalCode: `ENV-${id}`,
		status,
		type: "endUserDelivery",
		trackingCode: null,
	};
}

function supplierOrder(
	id: number,
	status: SupplierOrderListItem["status"],
	operationCompleted = true,
): SupplierOrderListItem {
	return {
		id,
		code: `OC-${id}`,
		externalReference: null,
		status,
		supplier: { id: 1, name: "Proveedor", active: true, deleted: false },
		operations: [],
		lotCount: 1,
		lotItemCount: 1,
		liveLotItemCount: 1,
		lotItemQuantity: "10",
		liveLotItemQuantity: "10",
		diagnosticCount: 0,
		highestDiagnosticSeverity: null,
		diagnosticMessages: [],
		availableActions: supplierOrderAvailableActions({
			status,
			operationCompleted,
			liveLineCount: 1,
			dispatchableQuantity: "10",
		}),
		requestedAt: null,
		confirmedAt: null,
		cancelledAt: null,
		createdAt: day(1),
		updatedAt: day(2),
	};
}

function operation(
	id: number,
	status: OperationListItem["status"],
): OperationListItem {
	return {
		id,
		code: `OP-${id}`,
		status,
		createdAt: day(1),
		updatedAt: day(2),
		finishedAt: null,
		from: day(1),
		to: day(8),
		includeRollOver: true,
		strategy: "fifo",
		notes: null,
		failureReason: status === "failed" ? "Sin proveedor activo" : null,
		reviewState: null,
		eligibleQuantity: "0",
		assignedQuantity: "0",
		rollOverQuantity: "0",
		eligibleItemCount: 0,
		assignedItemCount: 0,
		rollOverItemCount: 0,
		lotCount: 0,
		supplierOrderCount: 0,
		destination: null,
		triggeredByUser: null,
		diagnosticCount: 0,
		highestDiagnosticSeverity: null,
		diagnosticMessages: [],
		availableActions: operationAvailableActions({
			status,
			liveSupplierOrderStatuses: [],
			lotCount: 0,
			rollOverCount: 0,
		}),
	};
}

function rollOver(id: number, operationCreatedAt = day(1)): RollOverListItem {
	return {
		id,
		stage: "postAllocation",
		status: "open",
		quantity: "1.5",
		reason: "Corte del proveedor",
		operation: {
			id: 1,
			code: "OP-1",
			status: "completed",
			createdAt: operationCreatedAt,
		},
		rebatchedIntoOperation: null,
		cartItem: { id: 9, code: "CI-9", userName: "Cliente" },
		createdAt: day(1),
		updatedAt: day(1),
	};
}

function payment(id: number, declaredAt: Date | null): PaymentAttemptListItem {
	return {
		id,
		amount: "1000",
		subtotalAmount: null,
		transferDiscountPercent: null,
		transferDiscountAmount: null,
		currency: "ARS",
		status: "pending",
		provider: "external",
		providerMode: null,
		providerPreferenceId: null,
		providerPaymentId: null,
		providerStatus: null,
		providerStatusDetail: null,
		checkoutUrl: null,
		sandboxCheckoutUrl: null,
		expiresAt: null,
		declaredReceiptReference: declaredAt ? `REF-${id}` : null,
		declaredReceiptAt: declaredAt,
		completedAt: null,
		cancelledAt: null,
		createdAt: day(1),
		updatedAt: day(1),
		userOrder: {
			id,
			code: `ORD-${id}`,
			cart: { id, code: `CART-${id}` },
			status: "pending",
			user: { id: "u", name: "Cliente", email: "cliente@example.com" },
		},
		paymentMethod: {
			id: 1,
			type: "bank_transfer",
			label: "Transferencia",
			provider: "external",
		},
		_count: { paymentProviderEvents: 0 },
	};
}

function input(
	overrides: Partial<OperationBoardInput> = {},
): OperationBoardInput {
	return {
		now: day(11),
		weeklyClosing: { next: day(13), previous: day(6) },
		closing: {
			paidOrderCount: 0,
			paidItemCount: 0,
			openRollOverCount: 0,
			openRollOverQuantity: "0",
			lateDeclaredTransfers: 0,
			suggestedWindow: { from: day(1), to: day(6) },
		},
		payments: [],
		operations: [],
		supplierOrders: [],
		shipments: [],
		packages: [],
		openRollOvers: [],
		staleRollOverBefore: day(5),
		disruptionReasons: { shipment: new Map(), package: new Map() },
		...overrides,
	};
}

/** Every `entity:id` the board lists, with the place it was listed in. */
function placements(board: OperationBoard) {
	const { stations } = board;
	const groups: Array<[string, Array<{ record: { id: number } }>]> = [
		["supplierOrder@supplier", stations.supplier.items],
		["shipment@inTransit", stations.inTransit.items],
		["package@fractionation", stations.fractionation.items],
		["package@delivery.ready", stations.delivery.ready.items],
		["shipment@delivery.shipments", stations.delivery.shipments.items],
		[
			"package@delivery.awaitingCollection",
			stations.delivery.awaitingCollection.items,
		],
		["operation@weeklyClosing", stations.weeklyClosing.drafts.items],
	];

	return [
		...groups.flatMap(([place, items]) =>
			items.map((item) => `${place}:${item.record.id}`),
		),
		...board.attention.items.flatMap((item) =>
			item.kind === "diagnostic"
				? []
				: [`${item.kind}@attention:${item.record.id}`],
		),
	];
}

describe("assembleOperationBoard", () => {
	it("returns an empty board that still satisfies the schema", () => {
		const board = assembleOperationBoard(input());

		expect(() => operationBoardSchema.parse(board)).not.toThrow();
		expect(placements(board)).toEqual([]);
		expect(board.attention).toEqual({ items: [], overflow: 0 });
		expect(board.stations.payments.declared.items).toEqual([]);
	});

	it("lists each record in exactly one place", () => {
		const board = assembleOperationBoard(
			input({
				operations: [operation(1, "draft"), operation(2, "failed")],
				supplierOrders: [
					supplierOrder(1, "pending"),
					supplierOrder(2, "requested"),
					supplierOrder(3, "confirmed"),
				],
				shipments: [
					shipment(1),
					shipment(2, { status: "readyForDispatch" }),
					shipment(3, {
						type: "endUserDelivery",
						deliveryMode: "pickupPoint",
					}),
					shipment(4, { status: "delayed" }),
				],
				packages: [
					pkg(1),
					pkg(2, { leg: "outbound", status: "readyForShipment" }),
					pkg(3, {
						leg: "outbound",
						status: "inTransit",
						shipment: packageShipment(9, "received"),
					}),
					pkg(4, { leg: "outbound", status: "failed" }),
				],
				openRollOvers: [rollOver(1)],
			}),
		);

		expect(placements(board).sort()).toEqual(
			[
				"operation@weeklyClosing:1",
				"operation@attention:2",
				"supplierOrder@supplier:1",
				"supplierOrder@supplier:2",
				"supplierOrder@supplier:3",
				"shipment@inTransit:1",
				"shipment@inTransit:2",
				"shipment@delivery.shipments:3",
				"shipment@attention:4",
				"package@fractionation:1",
				"package@delivery.ready:2",
				"package@delivery.awaitingCollection:3",
				"package@attention:4",
				"rollOver@attention:1",
			].sort(),
		);
	});

	it("sends a delayed shipment to attention with its remedy and recorded reason", () => {
		const board = assembleOperationBoard(
			input({
				shipments: [shipment(4, { status: "delayed" })],
				disruptionReasons: {
					shipment: new Map([[4, "No había nadie en el domicilio"]]),
					package: new Map(),
				},
			}),
		);

		expect(board.stations.inTransit.items).toEqual([]);
		expect(board.attention.items).toHaveLength(1);
		expect(board.attention.items[0]).toMatchObject({
			kind: "shipment",
			nextStep: { action: "recover", enabled: true },
			reason: "No había nadie en el domicilio",
		});
	});

	it("shows a package disrupted along with its shipment once, as the shipment", () => {
		const board = assembleOperationBoard(
			input({
				shipments: [shipment(4, { status: "delayed" })],
				packages: [
					pkg(7, {
						leg: "outbound",
						status: "delayed",
						shipment: packageShipment(4, "delayed"),
					}),
				],
			}),
		);

		expect(placements(board)).toEqual(["shipment@attention:4"]);
	});

	it("keeps an open roll over out of attention until later operations skipped it", () => {
		const rollOvers = [rollOver(1, day(2)), rollOver(2, day(7))];
		const ids = (staleRollOverBefore: Date | null) =>
			placements(
				assembleOperationBoard(
					input({ openRollOvers: rollOvers, staleRollOverBefore }),
				),
			);

		expect(ids(day(5))).toEqual(["rollOver@attention:1"]);
		expect(ids(null)).toEqual([]);
	});

	it("drops from a station what has no enabled next step", () => {
		const board = assembleOperationBoard(
			input({
				supplierOrders: [supplierOrder(1, "pending", false)],
				packages: [pkg(1, { leg: "outbound", status: "received" })],
			}),
		);

		expect(placements(board)).toEqual([]);
	});

	it("points at a critical diagnostic without pulling the record from its station", () => {
		const board = assembleOperationBoard(
			input({
				shipments: [
					shipment(1, {
						highestDiagnosticSeverity: "critical",
						diagnosticMessages: ["Sin modo de entrega"],
					}),
				],
			}),
		);

		expect(placements(board)).toEqual(["shipment@inTransit:1"]);
		expect(board.attention.items).toEqual([
			{
				kind: "diagnostic",
				entity: "shipment",
				id: 1,
				code: "ENV-1",
				messages: ["Sin modo de entrega"],
				waitingSince: day(2),
			},
		]);
	});

	it("caps a group at the oldest items and reports the rest as overflow", () => {
		const shipments = Array.from({ length: BOARD_GROUP_CAP + 3 }, (_, index) =>
			shipment(index + 1, { updatedAt: new Date(day(10).getTime() - index) }),
		);
		const board = assembleOperationBoard(input({ shipments }));
		const { items, overflow } = board.stations.inTransit;

		expect(items).toHaveLength(BOARD_GROUP_CAP);
		expect(overflow).toBe(3);
		expect(items[0]?.record.id).toBe(BOARD_GROUP_CAP + 3);
	});

	it("splits transfers into declared, oldest report first, and awaiting", () => {
		const board = assembleOperationBoard(
			input({
				payments: [payment(1, day(9)), payment(2, day(8)), payment(3, null)],
			}),
		);
		const { declared, awaiting } = board.stations.payments;

		expect(declared.items.map((item) => item.record.id)).toEqual([2, 1]);
		expect(declared.items[0]?.nextStep?.action).toBe("verify");
		expect(awaiting.items.map((item) => item.record.id)).toEqual([3]);
		expect(awaiting.items[0]?.nextStep?.action).toBe("settle");
	});
});
