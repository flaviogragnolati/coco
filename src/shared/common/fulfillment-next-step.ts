/**
 * Which of the commands the server declared reachable is *the* next step of a
 * record, and which are the rest. The matrices in `fulfillment-transitions.ts`
 * still decide what is reachable; this only ranks it, so the board, the lists
 * and the detail all highlight the same command.
 *
 * Pure data, reachable from client bundles like the matrices themselves.
 */

import type {
	AvailableAction,
	OperationCommandKey,
	PackageCommandKey,
	ShipmentCommandKey,
	SupplierOrderCommandKey,
} from "./fulfillment-transitions";

export type NextStepCommandKeys = {
	operation: OperationCommandKey;
	supplierOrder: SupplierOrderCommandKey;
	shipment: ShipmentCommandKey;
	package: PackageCommandKey;
};

export type NextStepEntity = keyof NextStepCommandKeys;

type PriorityTable = {
	[TEntity in NextStepEntity]: readonly NextStepCommandKeys[TEntity][];
};

/** The normal path of each entity, in the order its commands are tried. */
export const nextStepPriority = {
	operation: ["execute"],
	supplierOrder: ["request", "confirm", "registerDispatch"],
	shipment: ["dispatch", "receive", "deliver"],
	package: ["fractionate", "confirmDelivery"],
} as const satisfies PriorityTable;

/**
 * What brings a disrupted record back, for the attention block. A supplier
 * order has no entry: it leaves the path only by being cancelled.
 */
export const remedyPriority = {
	operation: ["rerun"],
	supplierOrder: [],
	shipment: ["recover", "retry"],
	package: ["recover", "writeOff"],
} as const satisfies PriorityTable;

export type SplitActions<TKey extends string> = {
	nextStep: AvailableAction<TKey> | null;
	others: AvailableAction<TKey>[];
};

/**
 * `nextStep` is the first key of the priority the server sent enabled; `others`
 * keeps the server's order, disabled entries included, so a surface can still
 * explain why a command is out of reach.
 */
export function splitAvailableActions<TEntity extends NextStepEntity>(
	entity: TEntity,
	availableActions: AvailableAction<NextStepCommandKeys[TEntity]>[],
	options?: { remedy?: boolean },
): SplitActions<NextStepCommandKeys[TEntity]> {
	const table: PriorityTable = options?.remedy
		? remedyPriority
		: nextStepPriority;
	const priority: readonly string[] = table[entity];

	const nextStep =
		priority
			.map((key) => availableActions.find((entry) => entry.action === key))
			.find((entry) => entry?.enabled) ?? null;

	return {
		nextStep,
		others: availableActions.filter((entry) => entry !== nextStep),
	};
}

/** The statuses that put a record in the attention block instead of a station. */
const disruptedStatuses: Record<NextStepEntity, readonly string[]> = {
	operation: ["failed"],
	supplierOrder: [],
	shipment: ["delayed", "failed"],
	package: ["delayed", "failed"],
};

/**
 * The split for a record seen on its own, in a list or in its detail: its
 * remedy when its status took it off the path, its normal next step otherwise.
 * The status decides, not reachability: a completed operation can be rerun,
 * and that is not its next step.
 */
export function splitRecordActions<TEntity extends NextStepEntity>(
	entity: TEntity,
	record: {
		status: string;
		availableActions: AvailableAction<NextStepCommandKeys[TEntity]>[];
	},
): SplitActions<NextStepCommandKeys[TEntity]> {
	return splitAvailableActions(entity, record.availableActions, {
		remedy: disruptedStatuses[entity].includes(record.status),
	});
}
