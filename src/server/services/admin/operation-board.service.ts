import { operationBoardSchema } from "~/schemas/admin/operation-board.schemas";
import type { db } from "~/server/db";
import { aggregableCartItemWhere } from "~/server/services/operations/operation-execution.service";
import { suggestOperationWindow } from "~/server/services/operations/operation-window";
import { getWeeklyClosingSchedule } from "~/server/services/weekly-closing/weekly-closing.service";
import type { OperationBoard } from "~/shared/common/admin-crud/operation-board.types";
import { getNextClosing } from "~/shared/common/date.helpers";
import { dispatchableShipmentStatuses } from "~/shared/common/fulfillment-transitions";
import {
	findStaleOpenRollOverThreshold,
	staleDraftThreshold,
} from "./operation.data";
import * as operationService from "./operation.service";
import { assembleOperationBoard } from "./operation-board.assembler";
import * as packageService from "./package.service";
import * as paymentService from "./payment.service";
import * as rollOverService from "./roll-over.service";
import * as shipmentService from "./shipment.service";
import * as supplierOrderService from "./supplier-order.service";

type AdminDb = typeof db;

/**
 * Safety bound per query, far above what a live week holds. The board lists 25
 * per group and reports the rest as overflow, so a bound this loose only guards
 * against an abnormal backlog turning a one-minute refresh into a table scan.
 */
const BOARD_LOAD_LIMIT = 200;

const disruptionActions = {
	shipment: ["shipment.markDelayed", "shipment.markFailed"],
	package: ["package.markDelayed", "package.markFailed"],
};

function readReason(metadata: unknown): string | null {
	if (typeof metadata !== "object" || metadata === null) return null;
	const reason = (metadata as { reason?: unknown }).reason;
	return typeof reason === "string" && reason.length > 0 ? reason : null;
}

/** The latest reason each disrupted record was marked with, read from the audit trail. */
async function loadDisruptionReasons(
	database: AdminDb,
	entityType: keyof typeof disruptionActions,
	ids: number[],
): Promise<Map<number, string>> {
	if (ids.length === 0) return new Map();

	const entries = await database.auditLog.findMany({
		where: {
			entityType,
			entityId: { in: ids.map(String) },
			action: { in: disruptionActions[entityType] },
		},
		select: { entityId: true, metadata: true },
		orderBy: [{ createdAt: "desc" }, { id: "desc" }],
	});

	const reasons = new Map<number, string>();
	for (const entry of entries) {
		const id = Number(entry.entityId);
		const reason = readReason(entry.metadata);
		if (reason !== null && !reasons.has(id)) reasons.set(id, reason);
	}
	return reasons;
}

/**
 * Two reads because the queue an admin verifies is ordered by report, while
 * the transfers still awaited are ordered by when the order was placed.
 */
async function loadPendingTransfers(database: AdminDb) {
	const [declared, awaiting] = await Promise.all([
		paymentService.listAttempts({ declaredOnly: true }, database),
		paymentService.listAwaitingAttempts(database, BOARD_LOAD_LIMIT),
	]);

	return [...declared, ...awaiting];
}

const disruptedWhere = {
	status: { in: ["delayed" as const, "failed" as const] },
};

/**
 * One bounded read per group, over disjoint statuses: a backlog in one group
 * cannot push another group's records out of a shared limit.
 */
async function loadGroups<TWhere, TItem>(
	list: (where: TWhere, database: AdminDb, take: number) => Promise<TItem[]>,
	database: AdminDb,
	groups: TWhere[],
) {
	const results = await Promise.all(
		groups.map((where) => list(where, database, BOARD_LOAD_LIMIT)),
	);
	return results.flat();
}

async function loadClosing(database: AdminDb, now: Date) {
	const schedule = await getWeeklyClosingSchedule();
	const paidDemand = {
		userOrder: { transactions: { some: { status: "completed" as const } } },
		sourceCartItem: aggregableCartItemWhere,
	};

	const [window, paidItemCount, paidOrders, openRollOvers] = await Promise.all([
		suggestOperationWindow(database, { now, schedule }),
		database.userOrderItem.count({ where: paidDemand }),
		database.userOrderItem.findMany({
			where: paidDemand,
			select: { userOrderId: true },
			distinct: ["userOrderId"],
		}),
		database.rollOver.aggregate({
			where: { status: "open" },
			_count: { _all: true },
			_sum: { quantity: true },
		}),
	]);

	return {
		weeklyClosing: {
			next: getNextClosing(now, schedule),
			previous: window.to,
		},
		closing: {
			paidOrderCount: paidOrders.length,
			paidItemCount,
			openRollOverCount: openRollOvers._count._all,
			openRollOverQuantity: (openRollOvers._sum.quantity ?? 0).toString(),
			lateDeclaredTransfers: window.lateDeclaredTransfers,
			suggestedWindow: { from: window.from, to: window.to },
		},
	};
}

/**
 * Everything that is waiting for an admin, in one read. Every query filters by
 * status, so the cost follows the live work and not the history; the sorting
 * into stations is `assembleOperationBoard`'s.
 */
export async function getOperationBoard(
	database: AdminDb,
	input: { now: Date },
): Promise<OperationBoard> {
	const staleRollOverBefore = await findStaleOpenRollOverThreshold(database);

	const [
		closing,
		payments,
		operations,
		supplierOrders,
		shipments,
		packages,
		openRollOvers,
	] = await Promise.all([
		loadClosing(database, input.now),
		loadPendingTransfers(database),
		operationService.listItemsWhere(
			{ status: { in: ["draft", "failed"] } },
			database,
			BOARD_LOAD_LIMIT,
			{
				staleOpenRollOverBefore: staleRollOverBefore,
				staleDraftBefore: staleDraftThreshold(input.now),
			},
		),
		supplierOrderService.listItemsWhere(
			{
				status: {
					in: ["pending", "requested", "confirmed", "readyForReceipt"],
				},
			},
			database,
			BOARD_LOAD_LIMIT,
		),
		loadGroups(shipmentService.listItemsWhere, database, [
			{ status: { in: [...dispatchableShipmentStatuses, "inTransit"] } },
			disruptedWhere,
		]),
		loadGroups(packageService.listItemsWhere, database, [
			disruptedWhere,
			{ leg: "inbound", status: "received" },
			{ leg: "outbound", status: "readyForShipment", shipmentId: null },
			{
				leg: "outbound",
				status: "inTransit",
				shipment: { status: "received", deliveryMode: "pickupPoint" },
			},
		]),
		rollOverService.listItemsWhere(
			{ status: "open" },
			database,
			BOARD_LOAD_LIMIT,
		),
	]);

	const disrupted = (records: Array<{ id: number; status: string }>) =>
		records
			.filter(
				(record) => record.status === "delayed" || record.status === "failed",
			)
			.map((record) => record.id);

	const [shipmentReasons, packageReasons] = await Promise.all([
		loadDisruptionReasons(database, "shipment", disrupted(shipments)),
		loadDisruptionReasons(database, "package", disrupted(packages)),
	]);

	return operationBoardSchema.parse(
		assembleOperationBoard({
			now: input.now,
			...closing,
			payments,
			operations,
			supplierOrders,
			shipments,
			packages,
			openRollOvers,
			staleRollOverBefore,
			disruptionReasons: { shipment: shipmentReasons, package: packageReasons },
		}),
	);
}
