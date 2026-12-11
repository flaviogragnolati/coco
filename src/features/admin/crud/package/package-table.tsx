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
	PackageCommandKey,
	PackageListItem,
} from "~/shared/common/admin-crud/package.types";
import { formatDateTimeShort } from "~/shared/common/date.helpers";
import { splitRecordActions } from "~/shared/common/fulfillment-next-step";
import {
	packageActionLabelMap,
	packageActionPresentation,
	packageLegConfig,
	packageStatusConfig,
} from "./package.mappers";

type OnNextStep = (pkg: PackageListItem, key: PackageCommandKey) => void;

const packageColumns = (
	onNextStep: OnNextStep,
	onOpen: (pkg: PackageListItem) => void,
): CrudColumn<PackageListItem>[] => [
	{
		key: "package",
		header: "Paquete",
		className: "min-w-44",
		cell: (pkg) => (
			<div className="flex flex-col gap-1">
				<EntityRef
					code={pkg.name}
					entity="package"
					id={pkg.id}
					onOpen={() => onOpen(pkg)}
				/>
				<IdTooltip id={pkg.id} label="Paquete" />
				{pkg.trackingCode ? (
					<span className="text-muted-foreground text-xs">
						Tracking {pkg.trackingCode}
					</span>
				) : null}
			</div>
		),
	},
	{
		key: "status",
		header: "Estado",
		cell: (pkg) => <StatusChip config={packageStatusConfig[pkg.status]} />,
	},
	{
		key: "leg",
		header: "Pata",
		cell: (pkg) => <StatusChip config={packageLegConfig[pkg.leg]} />,
	},
	{
		key: "shipment",
		header: "Envío",
		className: "min-w-44",
		cell: (pkg) =>
			pkg.shipment ? (
				<div className="flex flex-col gap-1">
					<span>{pkg.shipment.internalCode}</span>
					<span className="text-muted-foreground text-xs">
						{pkg.shipment.name}
					</span>
				</div>
			) : (
				<span className="text-muted-foreground text-xs">Sin envío</span>
			),
	},
	{
		key: "quantity",
		header: "Cantidades",
		className: "min-w-52",
		cell: (pkg) => (
			<div className="flex flex-col gap-1 text-xs">
				<span>Líneas: {pkg.packageLineQuantity}</span>
				<span>Asignado: {pkg.packagedAllocationQuantity}</span>
				<span>Sin asignar: {pkg.unallocatedQuantity}</span>
			</div>
		),
	},
	{
		key: "diagnostics",
		header: "Diagnósticos",
		className: "min-w-60",
		cell: (pkg) => (
			<div className="flex flex-col gap-1">
				<OperationalDiagnosticBadge
					count={pkg.diagnosticCount}
					severity={pkg.highestDiagnosticSeverity}
				/>
				{pkg.diagnosticMessages.map((message) => (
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
		cell: (pkg) => (
			<div className="flex flex-col gap-1 text-xs">
				<DateTooltip value={pkg.createdAt} />
				<span className="text-muted-foreground">
					Act. {formatDateTimeShort(new Date(pkg.updatedAt))}
				</span>
			</div>
		),
	},
	{
		key: "nextStep",
		header: "Siguiente paso",
		cell: (pkg) => {
			const { nextStep } = presentSplit(
				splitRecordActions("package", pkg),
				packageActionLabelMap,
				packageActionPresentation,
			);

			return nextStep ? (
				<NextStepButton
					action={nextStep}
					onRun={() => onNextStep(pkg, nextStep.key)}
					size="sm"
				/>
			) : null;
		},
	},
];

export function PackageTable({
	packages,
	onSelect,
	onNextStep,
}: {
	packages: PackageListItem[];
	onSelect: (pkg: PackageListItem) => void;
	onNextStep: OnNextStep;
}) {
	return (
		<CrudTable
			columns={packageColumns(onNextStep, onSelect)}
			getRowAriaLabel={(pkg) => `Ver paquete ${pkg.name}`}
			getRowKey={(pkg) => pkg.id}
			items={packages}
			onRowClick={onSelect}
		/>
	);
}
