import {
	type CommandPresentation,
	type PresentedAction,
	paymentActionLabelMap,
	paymentActionPresentation,
	presentAction,
	rollOverActionLabelMap,
	rollOverActionPresentation,
} from "~/features/admin/crud/_lib/command-presentation";
import {
	operationActionLabelMap,
	operationActionPresentation,
	operationStatusConfig,
} from "~/features/admin/crud/operation/operation.mappers";
import {
	packageActionLabelMap,
	packageActionPresentation,
	packageLegLabelMap,
	packageStatusConfig,
} from "~/features/admin/crud/package/package.mappers";
import { rollOverStatusConfig } from "~/features/admin/crud/roll-over/roll-over.mappers";
import { groupOutboundPackages } from "~/features/admin/crud/shipment/outbound-package-groups";
import {
	deliveryModeLabelMap,
	shipmentActionLabelMap,
	shipmentActionPresentation,
	shipmentStatusConfig,
} from "~/features/admin/crud/shipment/shipment.mappers";
import {
	supplierOrderActionLabelMap,
	supplierOrderActionPresentation,
	supplierOrderStatusConfig,
} from "~/features/admin/crud/supplier-order/supplier-order.mappers";
import {
	type AdminEntity,
	entityDetailHref,
} from "~/features/admin/shell/entity-icons";
import type {
	AttentionPending,
	OperationPending,
	PackagePending,
	PaymentPending,
	RollOverPending,
	ShipmentPending,
	SupplierOrderPending,
} from "~/shared/common/admin-crud/operation-board.types";
import type { PaymentAttemptListItem } from "~/shared/common/admin-crud/payment.types";
import type { StatusConfig } from "~/shared/common/admin-crud/status-config";
import { formatCurrency } from "~/shared/common/commerce.helpers";
import { formatDateNumeric } from "~/shared/common/date.helpers";
import type { DeliveryPreference } from "~/shared/common/delivery-display";

export type BoardAction = PresentedAction;

/** What the board hands a command hook to act on a row. */
export type BoardTarget =
	| { entity: "payment"; attempt: PaymentAttemptListItem }
	| { entity: "operation"; id: number }
	| { entity: "supplierOrder"; id: number }
	| { entity: "shipment"; id: number }
	| { entity: "package"; id: number }
	| {
			entity: "rollOver";
			id: number;
			rollOver: { quantity: string; cartItem: { code: string } };
	  };

export type BoardRow = {
	key: string;
	entity: AdminEntity;
	id: number;
	code: string;
	title: string;
	facts: string[];
	status: StatusConfig | null;
	waitingLabel: string;
	href: string;
	nextStep: BoardAction | null;
	others: BoardAction[];
	/** Null on a row that only points at a record, with nothing to launch. */
	target: BoardTarget | null;
	/** Why the row needs attention, when it does. */
	note: string | null;
};

type ServerAction<TKey extends string> = {
	action: TKey;
	enabled: boolean;
	reason?: string;
};

function plural(count: number, one: string, many: string) {
	return `${count} ${count === 1 ? one : many}`;
}

export function formatWaiting(since: Date, now: Date) {
	const minutes = Math.floor((now.getTime() - since.getTime()) / 60_000);
	if (minutes < 1) return "recién";
	if (minutes < 60) return `hace ${minutes} min`;

	const hours = Math.floor(minutes / 60);
	if (hours < 24) return `hace ${hours} h`;

	return `hace ${plural(Math.floor(hours / 24), "día", "días")}`;
}

function toActions<TKey extends string>(
	pending: {
		nextStep: ServerAction<TKey> | null;
		others: ServerAction<TKey>[];
	},
	labels: Record<TKey, string>,
	presentations: Record<TKey, CommandPresentation>,
) {
	const toAction = (entry: ServerAction<TKey>): BoardAction =>
		presentAction(entry, labels, presentations);

	return {
		nextStep: pending.nextStep ? toAction(pending.nextStep) : null,
		others: pending.others.map(toAction),
	};
}

const compact = (facts: Array<string | null | undefined | false>) =>
	facts.filter((fact): fact is string => Boolean(fact));

export function paymentRow(pending: PaymentPending, now: Date): BoardRow {
	const attempt = pending.record;

	return {
		key: `payment:${attempt.id}`,
		entity: "payment",
		id: attempt.id,
		code: attempt.userOrder.code,
		title: attempt.userOrder.user.name,
		facts: compact([
			formatCurrency(attempt.amount, attempt.currency),
			attempt.declaredReceiptReference
				? `Comprobante ${attempt.declaredReceiptReference}`
				: attempt.paymentMethod.label,
		]),
		status: null,
		waitingLabel: formatWaiting(pending.waitingSince, now),
		href: entityDetailHref("payment", attempt.id),
		...toActions(pending, paymentActionLabelMap, paymentActionPresentation),
		target: { entity: "payment", attempt },
		note: null,
	};
}

export function operationRow(
	pending: OperationPending,
	now: Date,
	note: string | null = null,
): BoardRow {
	const operation = pending.record;

	return {
		key: `operation:${operation.id}`,
		entity: "operation",
		id: operation.id,
		code: operation.code,
		title: `${formatDateNumeric(operation.from)} – ${formatDateNumeric(operation.to)}`,
		facts: compact([
			plural(operation.eligibleItemCount, "ítem", "ítems"),
			operation.lotCount > 0 && plural(operation.lotCount, "lote", "lotes"),
		]),
		status: operationStatusConfig[operation.status],
		waitingLabel: formatWaiting(pending.waitingSince, now),
		href: entityDetailHref("operation", operation.id),
		...toActions(pending, operationActionLabelMap, operationActionPresentation),
		target: { entity: "operation", id: operation.id },
		note: note ?? operation.failureReason,
	};
}

export function supplierOrderRow(
	pending: SupplierOrderPending,
	now: Date,
): BoardRow {
	const order = pending.record;

	return {
		key: `supplierOrder:${order.id}`,
		entity: "supplierOrder",
		id: order.id,
		code: order.code,
		title: order.supplier.name,
		facts: compact([
			plural(order.liveLotItemCount, "línea", "líneas"),
			order.externalReference && `Ref. ${order.externalReference}`,
		]),
		status: supplierOrderStatusConfig[order.status],
		waitingLabel: formatWaiting(pending.waitingSince, now),
		href: entityDetailHref("supplierOrder", order.id),
		...toActions(
			pending,
			supplierOrderActionLabelMap,
			supplierOrderActionPresentation,
		),
		target: { entity: "supplierOrder", id: order.id },
		note: null,
	};
}

export function shipmentRow(
	pending: ShipmentPending,
	now: Date,
	note: string | null = null,
): BoardRow {
	const shipment = pending.record;

	return {
		key: `shipment:${shipment.id}`,
		entity: "shipment",
		id: shipment.id,
		code: shipment.internalCode,
		title: shipment.name,
		facts: compact([
			plural(shipment.packageCount, "paquete", "paquetes"),
			shipment.deliveryMode && deliveryModeLabelMap[shipment.deliveryMode],
			shipment.carrierOrder?.carrier.name,
		]),
		status: shipmentStatusConfig[shipment.status],
		waitingLabel: formatWaiting(pending.waitingSince, now),
		href: entityDetailHref("shipment", shipment.id),
		...toActions(pending, shipmentActionLabelMap, shipmentActionPresentation),
		target: { entity: "shipment", id: shipment.id },
		note,
	};
}

export function packageRow(
	pending: PackagePending,
	now: Date,
	note: string | null = null,
): BoardRow {
	const pkg = pending.record;
	const title = pkg.order
		? `${pkg.order.customerName} · ${pkg.order.orderCode}`
		: pkg.orderCount > 1
			? `${pkg.orderCount} pedidos`
			: packageLegLabelMap[pkg.leg];

	return {
		key: `package:${pkg.id}`,
		entity: "package",
		id: pkg.id,
		code: pkg.name,
		title,
		facts: compact([
			plural(pkg.packageLineCount, "línea", "líneas"),
			pkg.shipment && `Envío ${pkg.shipment.internalCode}`,
		]),
		status: packageStatusConfig[pkg.status],
		waitingLabel: formatWaiting(pending.waitingSince, now),
		href: entityDetailHref("package", pkg.id),
		...toActions(pending, packageActionLabelMap, packageActionPresentation),
		target: { entity: "package", id: pkg.id },
		note,
	};
}

export function rollOverRow(
	pending: RollOverPending,
	now: Date,
	note: string | null = null,
): BoardRow {
	const rollOver = pending.record;

	return {
		key: `rollOver:${rollOver.id}`,
		entity: "rollOver",
		id: rollOver.id,
		code: rollOver.cartItem.code,
		title: rollOver.cartItem.userName,
		facts: compact([
			`Cantidad ${rollOver.quantity}`,
			`Operación ${rollOver.operation.code}`,
		]),
		status: rollOverStatusConfig[rollOver.status],
		waitingLabel: formatWaiting(pending.waitingSince, now),
		href: entityDetailHref("rollOver", rollOver.id),
		...toActions(pending, rollOverActionLabelMap, rollOverActionPresentation),
		target: { entity: "rollOver", id: rollOver.id, rollOver },
		note: note ?? rollOver.reason,
	};
}

export function attentionRow(pending: AttentionPending, now: Date): BoardRow {
	switch (pending.kind) {
		case "shipment":
			return shipmentRow(pending, now, pending.reason);
		case "package":
			return packageRow(pending, now, pending.reason);
		case "operation":
			return operationRow(pending, now, pending.reason);
		case "rollOver":
			return rollOverRow(pending, now, pending.reason);
		case "diagnostic":
			return {
				key: `diagnostic:${pending.entity}:${pending.id}`,
				entity: pending.entity,
				id: pending.id,
				code: pending.code,
				title: "Diagnóstico crítico",
				facts: [],
				status: null,
				waitingLabel: formatWaiting(pending.waitingSince, now),
				href: entityDetailHref(pending.entity, pending.id),
				nextStep: null,
				others: [],
				target: null,
				note: pending.messages.join(" · ") || null,
			};
	}
}

/** The first `cap` rows read as cards; the rest fold into the dense list. */
export function splitForCards<TRow>(rows: TRow[], cap = 4) {
	return { cards: rows.slice(0, cap), rest: rows.slice(cap) };
}

export type DeliveryGroup = {
	key: string;
	label: string;
	rows: BoardRow[];
	/** What "Armar envío" starts from; null when the group cannot ship as one. */
	initial: {
		deliveryMode: DeliveryPreference;
		pickupPointId: number | null;
		packageIds: number[];
	} | null;
	/** Why the group has no shipment to build, when it has none. */
	blockedReason: string | null;
};

const blockedReasons: Record<string, string> = {
	none: "El pedido todavía no eligió cómo recibirlo.",
	multi: "Sirven a varios pedidos: el envío se arma desde Envíos.",
};

/**
 * Packed packages waiting for a shipment, bucketed the way the shipment dialog
 * buckets them, so one group is one shipment to build.
 */
export function deliveryGroups(
	pendings: PackagePending[],
	now: Date,
): DeliveryGroup[] {
	const byId = new Map(pendings.map((pending) => [pending.record.id, pending]));

	return groupOutboundPackages(pendings.map((pending) => pending.record)).map(
		(group) => ({
			key: group.key,
			label: group.label,
			rows: group.packages.flatMap((pkg) => {
				const pending = byId.get(pkg.id);
				return pending ? [packageRow(pending, now)] : [];
			}),
			initial: group.delivery && {
				deliveryMode: group.delivery.mode,
				pickupPointId: group.delivery.pickupPointId,
				packageIds: group.packages.map((pkg) => pkg.id),
			},
			blockedReason: group.delivery
				? null
				: (blockedReasons[group.key] ?? null),
		}),
	);
}
