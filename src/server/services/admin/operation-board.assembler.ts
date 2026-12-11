import type { OperationListItem } from "~/shared/common/admin-crud/operation.types";
import type {
	AttentionPending,
	BoardGroup,
	OperationBoard,
} from "~/shared/common/admin-crud/operation-board.types";
import type { PackageListItem } from "~/shared/common/admin-crud/package.types";
import type { PaymentAttemptListItem } from "~/shared/common/admin-crud/payment.types";
import type { RollOverListItem } from "~/shared/common/admin-crud/roll-over.types";
import type { ShipmentListItem } from "~/shared/common/admin-crud/shipment.types";
import type { SupplierOrderListItem } from "~/shared/common/admin-crud/supplier-order.types";
import {
	type NextStepCommandKeys,
	type NextStepEntity,
	splitAvailableActions,
} from "~/shared/common/fulfillment-next-step";
import type { AvailableAction } from "~/shared/common/fulfillment-transitions";

/** How many pending items a group lists before the rest becomes `overflow`. */
export const BOARD_GROUP_CAP = 25;

export type OperationBoardInput = {
	now: Date;
	weeklyClosing: OperationBoard["weeklyClosing"];
	closing: Omit<OperationBoard["stations"]["weeklyClosing"], "drafts">;
	/** Pending external attempts, declared or not. */
	payments: PaymentAttemptListItem[];
	/** Drafts and failed operations. */
	operations: OperationListItem[];
	supplierOrders: SupplierOrderListItem[];
	shipments: ShipmentListItem[];
	packages: PackageListItem[];
	openRollOvers: RollOverListItem[];
	/**
	 * Operations created before this instant have had enough later ones run that
	 * an open roll over of theirs is stale. Null while too few have run.
	 */
	staleRollOverBefore: Date | null;
	/** The reason recorded when each disrupted record left its path. */
	disruptionReasons: {
		shipment: Map<number, string>;
		package: Map<number, string>;
	};
};

type Waiting = { waitingSince: Date };

const disruptedStatuses: ReadonlySet<string> = new Set(["delayed", "failed"]);

function capGroup<TItem extends Waiting>(items: TItem[]): BoardGroup<TItem> {
	const sorted = [...items].sort(
		(left, right) => left.waitingSince.getTime() - right.waitingSince.getTime(),
	);

	return {
		items: sorted.slice(0, BOARD_GROUP_CAP),
		overflow: Math.max(0, sorted.length - BOARD_GROUP_CAP),
	};
}

function pending<
	TEntity extends NextStepEntity,
	TRecord extends {
		updatedAt: Date;
		availableActions: AvailableAction<NextStepCommandKeys[TEntity]>[];
	},
>(entity: TEntity, record: TRecord, options?: { remedy?: boolean }) {
	return {
		record,
		...splitAvailableActions(entity, record.availableActions, options),
		waitingSince: record.updatedAt,
	};
}

/** A station only lists what can be acted on: no next step, no pending item. */
function actionable<TItem extends { nextStep: unknown }>(items: TItem[]) {
	return items.filter((item) => item.nextStep !== null);
}

function criticalDiagnostic(
	entity: Extract<AttentionPending, { kind: "diagnostic" }>["entity"],
	record: {
		id: number;
		highestDiagnosticSeverity: "warning" | "critical" | null;
		diagnosticMessages: string[];
		updatedAt: Date;
	},
	code: string,
): AttentionPending[] {
	if (record.highestDiagnosticSeverity !== "critical") return [];

	return [
		{
			kind: "diagnostic",
			entity,
			id: record.id,
			code,
			messages: record.diagnosticMessages,
			waitingSince: record.updatedAt,
		},
	];
}

/**
 * Sorts every live record into the one place it is acted from. A disrupted
 * record belongs to the attention block and to no station; a package disrupted
 * along with its shipment is represented by the shipment alone, because that is
 * where its remedy is.
 */
export function assembleOperationBoard(
	input: OperationBoardInput,
): OperationBoard {
	const declared = input.payments.filter(
		(attempt) => attempt.declaredReceiptReference !== null,
	);
	const awaiting = input.payments.filter(
		(attempt) => attempt.declaredReceiptReference === null,
	);

	const disruptedShipments = input.shipments.filter((shipment) =>
		disruptedStatuses.has(shipment.status),
	);
	const liveShipments = input.shipments.filter(
		(shipment) => !disruptedStatuses.has(shipment.status),
	);
	const disruptedPackages = input.packages.filter((pkg) =>
		disruptedStatuses.has(pkg.status),
	);
	const livePackages = input.packages.filter(
		(pkg) => !disruptedStatuses.has(pkg.status),
	);
	const drafts = input.operations.filter(
		(operation) => operation.status === "draft",
	);
	const failedOperations = input.operations.filter(
		(operation) => operation.status === "failed",
	);

	const staleBefore = input.staleRollOverBefore;
	const staleRollOvers =
		staleBefore === null
			? []
			: input.openRollOvers.filter(
					(rollOver) => rollOver.operation.createdAt < staleBefore,
				);

	const attention: AttentionPending[] = [
		...disruptedShipments.map((shipment) => ({
			kind: "shipment" as const,
			...pending("shipment", shipment, { remedy: true }),
			reason: input.disruptionReasons.shipment.get(shipment.id) ?? null,
		})),
		...disruptedPackages
			.filter(
				(pkg) =>
					pkg.shipment === null || !disruptedStatuses.has(pkg.shipment.status),
			)
			.map((pkg) => ({
				kind: "package" as const,
				...pending("package", pkg, { remedy: true }),
				reason: input.disruptionReasons.package.get(pkg.id) ?? null,
			})),
		...failedOperations.map((operation) => ({
			kind: "operation" as const,
			...pending("operation", operation, { remedy: true }),
			reason: operation.failureReason,
		})),
		...staleRollOvers.map((rollOver) => ({
			kind: "rollOver" as const,
			record: rollOver,
			nextStep: { action: "resolve" as const, enabled: true },
			others: [],
			waitingSince: rollOver.createdAt,
			reason: rollOver.reason,
		})),
		...drafts.flatMap((operation) =>
			criticalDiagnostic("operation", operation, operation.code),
		),
		...input.supplierOrders.flatMap((order) =>
			criticalDiagnostic("supplierOrder", order, order.code),
		),
		...liveShipments.flatMap((shipment) =>
			criticalDiagnostic("shipment", shipment, shipment.internalCode),
		),
		...livePackages.flatMap((pkg) =>
			criticalDiagnostic("package", pkg, pkg.name),
		),
	];

	return {
		generatedAt: input.now,
		weeklyClosing: input.weeklyClosing,
		stations: {
			payments: {
				declared: capGroup(
					declared.map((attempt) => ({
						record: attempt,
						nextStep: { action: "verify" as const, enabled: true },
						others: [],
						waitingSince: attempt.declaredReceiptAt ?? attempt.createdAt,
					})),
				),
				awaiting: capGroup(
					awaiting.map((attempt) => ({
						record: attempt,
						nextStep: { action: "settle" as const, enabled: true },
						others: [],
						waitingSince: attempt.createdAt,
					})),
				),
			},
			weeklyClosing: {
				...input.closing,
				drafts: capGroup(
					actionable(drafts.map((draft) => pending("operation", draft))),
				),
			},
			supplier: capGroup(
				actionable(
					input.supplierOrders.map((order) => pending("supplierOrder", order)),
				),
			),
			inTransit: capGroup(
				actionable(
					liveShipments
						.filter((shipment) => shipment.type === "internalTransfer")
						.map((shipment) => pending("shipment", shipment)),
				),
			),
			fractionation: capGroup(
				actionable(
					livePackages
						.filter((pkg) => pkg.leg === "inbound")
						.map((pkg) => pending("package", pkg)),
				),
			),
			delivery: {
				// Not filtered by next step: what moves these is a new shipment, which
				// is not a package command.
				ready: capGroup(
					livePackages
						.filter(
							(pkg) =>
								pkg.leg === "outbound" &&
								pkg.status === "readyForShipment" &&
								pkg.shipment === null,
						)
						.map((pkg) => pending("package", pkg)),
				),
				shipments: capGroup(
					actionable(
						liveShipments
							.filter((shipment) => shipment.type === "endUserDelivery")
							.map((shipment) => pending("shipment", shipment)),
					),
				),
				awaitingCollection: capGroup(
					actionable(
						livePackages
							.filter(
								(pkg) =>
									pkg.leg === "outbound" &&
									pkg.status === "inTransit" &&
									pkg.shipment?.status === "received",
							)
							.map((pkg) => pending("package", pkg)),
					),
				),
			},
		},
		attention: capGroup(attention),
	};
}
