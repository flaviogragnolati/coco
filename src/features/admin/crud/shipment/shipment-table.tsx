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
	ShipmentCommandKey,
	ShipmentListItem,
} from "~/shared/common/admin-crud/shipment.types";
import { formatDateTimeShort } from "~/shared/common/date.helpers";
import { splitRecordActions } from "~/shared/common/fulfillment-next-step";
import {
	shipmentActionLabelMap,
	shipmentActionPresentation,
	shipmentStatusConfig,
	shipmentTypeConfig,
} from "./shipment.mappers";

type ShipmentTableHandlers = {
	onSelect: (shipment: ShipmentListItem) => void;
	onNextStep: (shipment: ShipmentListItem, key: ShipmentCommandKey) => void;
};

const shipmentColumns = ({
	onSelect,
	onNextStep,
}: ShipmentTableHandlers): CrudColumn<ShipmentListItem>[] => [
	{
		key: "shipment",
		header: "Envío",
		className: "min-w-48",
		cell: (shipment) => (
			<div className="flex flex-col gap-1">
				<EntityRef
					code={shipment.internalCode}
					entity="shipment"
					id={shipment.id}
					onOpen={() => onSelect(shipment)}
				/>
				<span className="text-muted-foreground text-xs">{shipment.name}</span>
				<IdTooltip id={shipment.id} label="Envío" />
			</div>
		),
	},
	{
		key: "type",
		header: "Tipo",
		cell: (shipment) => (
			<StatusChip config={shipmentTypeConfig[shipment.type]} />
		),
	},
	{
		key: "status",
		header: "Estado",
		cell: (shipment) => (
			<StatusChip config={shipmentStatusConfig[shipment.status]} />
		),
	},
	{
		key: "carrier",
		header: "Transportista",
		className: "min-w-44",
		cell: (shipment) =>
			shipment.carrierOrder ? (
				<div className="flex flex-col gap-1">
					<span>{shipment.carrierOrder.code}</span>
					<span className="text-muted-foreground text-xs">
						{shipment.carrierOrder.carrier.name}
					</span>
				</div>
			) : (
				<span className="text-muted-foreground text-xs">Sin orden carrier</span>
			),
	},
	{
		key: "quantity",
		header: "Cantidades",
		className: "min-w-52",
		cell: (shipment) => (
			<div className="flex flex-col gap-1 text-xs">
				<span>Paquetes: {shipment.packageCount}</span>
				<span>Líneas: {shipment.transportedQuantity}</span>
				<span>Asignado: {shipment.packagedAllocationQuantity}</span>
			</div>
		),
	},
	{
		key: "diagnostics",
		header: "Diagnósticos",
		className: "min-w-60",
		cell: (shipment) => (
			<div className="flex flex-col gap-1">
				<OperationalDiagnosticBadge
					count={shipment.diagnosticCount}
					severity={shipment.highestDiagnosticSeverity}
				/>
				{shipment.diagnosticMessages.map((message) => (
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
		cell: (shipment) => (
			<div className="flex flex-col gap-1 text-xs">
				<DateTooltip value={shipment.createdAt} />
				<span className="text-muted-foreground">
					Act. {formatDateTimeShort(new Date(shipment.updatedAt))}
				</span>
			</div>
		),
	},
	{
		key: "nextStep",
		header: "Siguiente paso",
		className: "min-w-40",
		cell: (shipment) => {
			const { nextStep } = presentSplit(
				splitRecordActions("shipment", shipment),
				shipmentActionLabelMap,
				shipmentActionPresentation,
			);

			return nextStep ? (
				<NextStepButton
					action={nextStep}
					onRun={() => onNextStep(shipment, nextStep.key)}
					size="sm"
				/>
			) : (
				<span className="text-muted-foreground text-xs">—</span>
			);
		},
	},
];

export function ShipmentTable({
	shipments,
	onSelect,
	onNextStep,
}: {
	shipments: ShipmentListItem[];
} & ShipmentTableHandlers) {
	return (
		<CrudTable
			columns={shipmentColumns({ onSelect, onNextStep })}
			getRowAriaLabel={(shipment) => `Ver envío ${shipment.internalCode}`}
			getRowKey={(shipment) => shipment.id}
			items={shipments}
			onRowClick={onSelect}
		/>
	);
}
