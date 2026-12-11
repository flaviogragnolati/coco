"use client";

import {
	DateTooltip,
	IdTooltip,
} from "~/features/admin/crud/_components/crud-cell-tooltips";
import { NextStepButton } from "~/features/admin/crud/_components/crud-next-step";
import { StatusChip } from "~/features/admin/crud/_components/crud-status-chip";
import { CrudTable } from "~/features/admin/crud/_components/crud-table";
import { EntityRef } from "~/features/admin/crud/_components/entity-ref";
import { OperationalDiagnosticBadge } from "~/features/admin/crud/_components/operational-diagnostic-badge";
import { presentSplit } from "~/features/admin/crud/_lib/command-presentation";
import type { CrudColumn } from "~/shared/common/admin-crud/crud.types";
import type {
	SupplierOrderCommandKey,
	SupplierOrderListItem,
} from "~/shared/common/admin-crud/supplier-order.types";
import { formatDateTimeShort } from "~/shared/common/date.helpers";
import { splitRecordActions } from "~/shared/common/fulfillment-next-step";
import {
	supplierOrderActionLabelMap,
	supplierOrderActionPresentation,
	supplierOrderStatusConfig,
} from "./supplier-order.mappers";

const supplierOrderColumns = (
	onOpen: (order: SupplierOrderListItem) => void,
): CrudColumn<SupplierOrderListItem>[] => [
	{
		key: "order",
		header: "Orden",
		className: "min-w-44",
		cell: (order) => (
			<div className="flex flex-col gap-1">
				<EntityRef
					code={order.code}
					entity="supplierOrder"
					id={order.id}
					onOpen={() => onOpen(order)}
				/>
				<IdTooltip id={order.id} label="Orden de proveedor" />
				{order.externalReference ? (
					<span className="text-muted-foreground text-xs">
						Ref. {order.externalReference}
					</span>
				) : null}
			</div>
		),
	},
	{
		key: "supplier",
		header: "Proveedor",
		className: "min-w-44",
		cell: (order) => <span>{order.supplier.name}</span>,
	},
	{
		key: "operations",
		header: "Operación",
		className: "min-w-44",
		cell: (order) => (
			<div className="flex flex-col items-start gap-1">
				{order.operations.length === 0 ? (
					<span className="text-muted-foreground text-xs">Sin operación</span>
				) : (
					order.operations.map((operation) => (
						<EntityRef
							code={operation.code}
							entity="operation"
							id={operation.id}
							key={operation.id}
						/>
					))
				)}
			</div>
		),
	},
	{
		key: "status",
		header: "Estado",
		cell: (order) => (
			<StatusChip config={supplierOrderStatusConfig[order.status]} />
		),
	},
	{
		key: "lines",
		header: "Líneas",
		className: "min-w-52",
		cell: (order) => (
			<div className="flex flex-col gap-1 text-xs">
				<span>
					Activas: {order.liveLotItemCount} / {order.lotItemCount}
				</span>
				<span>Cantidad activa: {order.liveLotItemQuantity}</span>
				<span className="text-muted-foreground">Lotes: {order.lotCount}</span>
			</div>
		),
	},
	{
		key: "diagnostics",
		header: "Diagnósticos",
		className: "min-w-60",
		cell: (order) => (
			<div className="flex flex-col gap-1">
				<OperationalDiagnosticBadge
					count={order.diagnosticCount}
					severity={order.highestDiagnosticSeverity}
				/>
				{order.diagnosticMessages.map((message) => (
					<span className="text-muted-foreground text-xs" key={message}>
						{message}
					</span>
				))}
			</div>
		),
	},
	{
		key: "dates",
		header: "Fechas",
		className: "min-w-44",
		cell: (order) => (
			<div className="flex flex-col gap-1 text-xs">
				<DateTooltip value={order.createdAt} />
				{order.requestedAt ? (
					<span className="text-muted-foreground">
						Solicitada {formatDateTimeShort(new Date(order.requestedAt))}
					</span>
				) : null}
				{order.confirmedAt ? (
					<span className="text-muted-foreground">
						Confirmada {formatDateTimeShort(new Date(order.confirmedAt))}
					</span>
				) : null}
				{order.cancelledAt ? (
					<span className="text-muted-foreground">
						Cancelada {formatDateTimeShort(new Date(order.cancelledAt))}
					</span>
				) : null}
			</div>
		),
	},
];

type OnNextStep = (
	order: SupplierOrderListItem,
	key: SupplierOrderCommandKey,
) => void;

function nextStepColumn(
	onNextStep: OnNextStep,
): CrudColumn<SupplierOrderListItem> {
	return {
		key: "nextStep",
		header: "Siguiente paso",
		cell: (order) => {
			const { nextStep } = presentSplit(
				splitRecordActions("supplierOrder", order),
				supplierOrderActionLabelMap,
				supplierOrderActionPresentation,
			);

			return nextStep ? (
				<NextStepButton
					action={nextStep}
					onRun={() => onNextStep(order, nextStep.key)}
					size="sm"
				/>
			) : null;
		},
	};
}

export function SupplierOrderTable({
	supplierOrders,
	onSelect,
	onNextStep,
}: {
	supplierOrders: SupplierOrderListItem[];
	onSelect: (order: SupplierOrderListItem) => void;
	onNextStep: OnNextStep;
}) {
	return (
		<CrudTable
			columns={[...supplierOrderColumns(onSelect), nextStepColumn(onNextStep)]}
			getRowAriaLabel={(order) => `Ver orden de proveedor ${order.code}`}
			getRowKey={(order) => order.id}
			items={supplierOrders}
			onRowClick={onSelect}
		/>
	);
}
