"use client";

import {
	DateTooltip,
	IdTooltip,
} from "~/features/admin/crud/_components/crud-cell-tooltips";
import { StatusChip } from "~/features/admin/crud/_components/crud-status-chip";
import { CrudTable } from "~/features/admin/crud/_components/crud-table";
import { EntityRef } from "~/features/admin/crud/_components/entity-ref";
import { OperationalDiagnosticBadge } from "~/features/admin/crud/_components/operational-diagnostic-badge";
import type { CrudColumn } from "~/shared/common/admin-crud/crud.types";
import type { LotListItem } from "~/shared/common/admin-crud/lot.types";
import { formatDateTimeShort } from "~/shared/common/date.helpers";
import { lotStatusConfig } from "./lot.mappers";

const lotColumns = (
	onOpen: (lot: LotListItem) => void,
): CrudColumn<LotListItem>[] => [
	{
		key: "lot",
		header: "Lote",
		className: "min-w-44",
		cell: (lot) => (
			<div className="flex flex-col gap-1">
				<EntityRef
					code={lot.code}
					entity="lot"
					id={lot.id}
					onOpen={() => onOpen(lot)}
				/>
				<IdTooltip id={lot.id} label="Lote" />
			</div>
		),
	},
	{
		key: "operation",
		header: "Operación",
		className: "min-w-44",
		cell: (lot) => (
			<div className="flex flex-col gap-1">
				<span>{lot.operation.code}</span>
				<IdTooltip id={lot.operation.id} label="Operación" />
			</div>
		),
	},
	{
		key: "supplier",
		header: "Proveedor",
		className: "min-w-48",
		cell: (lot) => (
			<div className="flex flex-col gap-1">
				<span>{lot.supplier.name}</span>
				{lot.supplierOrder ? (
					<EntityRef
						code={lot.supplierOrder.code}
						entity="supplierOrder"
						id={lot.supplierOrder.id}
						size="sm"
					/>
				) : (
					<span className="text-muted-foreground text-xs">
						Sin orden proveedor
					</span>
				)}
			</div>
		),
	},
	{
		key: "status",
		header: "Estado",
		cell: (lot) => <StatusChip config={lotStatusConfig[lot.status]} />,
	},
	{
		key: "quantity",
		header: "Cantidades",
		className: "min-w-52",
		cell: (lot) => (
			<div className="flex flex-col gap-1 text-xs">
				<span>Líneas: {lot.lotItemQuantity}</span>
				<span>Demanda: {lot.demandAllocationQuantity}</span>
				<span>Pendiente empaque: {lot.pendingQuantity}</span>
			</div>
		),
	},
	{
		key: "diagnostics",
		header: "Diagnósticos",
		className: "min-w-60",
		cell: (lot) => (
			<div className="flex flex-col gap-1">
				<OperationalDiagnosticBadge
					count={lot.diagnosticCount}
					severity={lot.highestDiagnosticSeverity}
				/>
				{lot.diagnosticMessages.map((message) => (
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
		cell: (lot) => (
			<div className="flex flex-col gap-1 text-xs">
				<DateTooltip value={lot.createdAt} />
				<span className="text-muted-foreground">
					Act. {formatDateTimeShort(new Date(lot.updatedAt))}
				</span>
			</div>
		),
	},
];

export function LotTable({
	lots,
	onSelect,
}: {
	lots: LotListItem[];
	onSelect: (lot: LotListItem) => void;
}) {
	return (
		<CrudTable
			columns={lotColumns(onSelect)}
			getRowAriaLabel={(lot) => `Ver lote ${lot.code}`}
			getRowKey={(lot) => lot.id}
			items={lots}
			onRowClick={onSelect}
		/>
	);
}
