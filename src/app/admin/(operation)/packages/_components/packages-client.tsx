"use client";

import {
	AlertTriangleIcon,
	ArrowLeftRightIcon,
	BoxesIcon,
	LayersIcon,
	PackageCheckIcon,
	SearchIcon,
} from "lucide-react";
import { useMemo, useState } from "react";

import { Field, FieldLabel } from "~/components/ui/field";
import { Input } from "~/components/ui/input";
import { Select } from "~/components/ui/select";
import { CrudFilterPanel } from "~/features/admin/crud/_components/crud-filter-panel";
import { CrudPageShell } from "~/features/admin/crud/_components/crud-page-shell";
import { CrudPaginationBar } from "~/features/admin/crud/_components/crud-pagination-bar";
import { CrudSortToggle } from "~/features/admin/crud/_components/crud-sort-toggle";
import {
	CrudEmptyState,
	CrudErrorState,
	CrudLoadingState,
} from "~/features/admin/crud/_components/crud-state";
import { CrudStatsCards } from "~/features/admin/crud/_components/crud-stats-cards";
import {
	packageLegOptions,
	packageStatusOptions,
} from "~/features/admin/crud/package/package.mappers";
import { usePackageCommands } from "~/features/admin/crud/package/package-commands";
import { PackageDetailDialog } from "~/features/admin/crud/package/package-detail-dialog";
import { PackageTable } from "~/features/admin/crud/package/package-table";
import type { CrudSortDirection } from "~/shared/common/admin-crud/crud.types";
import type { DiagnosticState } from "~/shared/common/admin-crud/operational-diagnostic.types";
import type {
	PackageLeg,
	PackageListItem,
	PackageStatus,
} from "~/shared/common/admin-crud/package.types";
import { api } from "~/trpc/react";

const allValue = "all";

function positiveIntOrUndefined(value: string) {
	if (!/^\d+$/.test(value)) return undefined;
	const parsed = Number(value);
	return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : undefined;
}

export function PackagesClient({
	initialDetailId,
	initialFilters = {},
}: {
	initialDetailId?: number;
	initialFilters?: {
		status?: PackageStatus | "all";
		leg?: PackageLeg | "all";
	};
}) {
	const [page, setPage] = useState(1);
	const [pageSize, setPageSize] = useState<number>(25);
	const [sortDirection, setSortDirection] = useState<CrudSortDirection>("desc");
	const [searchTerm, setSearchTerm] = useState("");
	const [status, setStatus] = useState<PackageStatus | "all">(
		initialFilters.status ?? "all",
	);
	const [leg, setLeg] = useState<PackageLeg | "all">(
		initialFilters.leg ?? "all",
	);
	const [diagnosticState, setDiagnosticState] =
		useState<DiagnosticState>("all");
	const [packageId, setPackageId] = useState("");
	const [shipmentId, setShipmentId] = useState("");
	const [lotId, setLotId] = useState("");
	const [lotItemId, setLotItemId] = useState("");
	const [productId, setProductId] = useState("");
	const [createdFrom, setCreatedFrom] = useState("");
	const [createdTo, setCreatedTo] = useState("");
	const [selectedPackageId, setSelectedPackageId] = useState<number | null>(
		initialDetailId ?? null,
	);
	// `fractionate` and `split` create rows the current selection does not
	// describe, and can touch several sources at once: the selection has to drop.
	const commands = usePackageCommands({
		onPackagesReplaced: () => setSelectedPackageId(null),
	});

	const updateFilter = <T,>(setter: (value: T) => void, value: T) => {
		setter(value);
		setPage(1);
	};

	const listInput = useMemo(
		() => ({
			page,
			pageSize,
			sortDirection,
			search: searchTerm.trim().length > 0 ? searchTerm : undefined,
			status: status === allValue ? undefined : status,
			leg: leg === allValue ? undefined : leg,
			diagnosticState,
			packageId: positiveIntOrUndefined(packageId),
			shipmentId: positiveIntOrUndefined(shipmentId),
			lotId: positiveIntOrUndefined(lotId),
			lotItemId: positiveIntOrUndefined(lotItemId),
			productId: positiveIntOrUndefined(productId),
			createdFrom: createdFrom || undefined,
			createdTo: createdTo || undefined,
		}),
		[
			createdFrom,
			createdTo,
			diagnosticState,
			leg,
			lotId,
			lotItemId,
			packageId,
			page,
			pageSize,
			productId,
			searchTerm,
			shipmentId,
			sortDirection,
			status,
		],
	);

	const activeAdvancedCount = [
		packageId,
		shipmentId,
		lotId,
		lotItemId,
		productId,
		createdFrom,
		createdTo,
	].filter((value) => value.length > 0).length;

	const listQuery = api.admin.package.list.useQuery(listInput);
	const statsQuery = api.admin.package.getStats.useQuery();
	const detailQuery = api.admin.package.getById.useQuery(
		{ id: selectedPackageId ?? 0 },
		{ enabled: selectedPackageId !== null },
	);

	const clearFilters = () => {
		setSearchTerm("");
		setStatus("all");
		setLeg("all");
		setDiagnosticState("all");
		setPackageId("");
		setShipmentId("");
		setLotId("");
		setLotItemId("");
		setProductId("");
		setCreatedFrom("");
		setCreatedTo("");
		setSortDirection("desc");
		setPage(1);
	};

	const renderTable = () => {
		if (listQuery.isLoading) return <CrudLoadingState />;
		if (listQuery.isError)
			return <CrudErrorState message={listQuery.error.message} />;

		const packages = listQuery.data?.items ?? [];
		if (packages.length === 0) {
			return (
				<CrudEmptyState
					description="Ajusta los filtros para revisar otros paquetes."
					title="No hay paquetes para mostrar"
				/>
			);
		}

		return (
			<PackageTable
				onNextStep={(pkg, command) => commands.run(command, pkg.id)}
				onSelect={(pkg: PackageListItem) => setSelectedPackageId(pkg.id)}
				packages={packages}
			/>
		);
	};

	const idFilters = [
		["packageId", "ID de paquete", packageId, setPackageId],
		["shipmentId", "ID de envío", shipmentId, setShipmentId],
		["lotId", "ID de lote", lotId, setLotId],
		["lotItemId", "ID de línea de lote", lotItemId, setLotItemId],
		["productId", "ID de producto", productId, setProductId],
	] as const;

	return (
		<CrudPageShell
			description="Consulta de paquetes, líneas, asignaciones empaquetadas y diagnósticos operativos."
			title="Paquetes"
		>
			{statsQuery.isLoading ? (
				<CrudLoadingState rows={2} />
			) : statsQuery.isError ? (
				<CrudErrorState message={statsQuery.error.message} />
			) : statsQuery.data ? (
				<CrudStatsCards
					stats={[
						{
							label: "Total",
							value: statsQuery.data.total,
							icon: LayersIcon,
						},
						{
							label: "Listos envío",
							value: statsQuery.data.byStatus.readyForShipment,
							icon: PackageCheckIcon,
							accent: "info",
						},
						{
							label: "Entrada / salida",
							value: `${statsQuery.data.byLeg.inbound ?? 0} / ${statsQuery.data.byLeg.outbound ?? 0}`,
							icon: ArrowLeftRightIcon,
							accent: "info",
						},
						{
							label: "Asignado",
							value: statsQuery.data.packagedAllocationQuantity,
							icon: BoxesIcon,
							accent: "info",
						},
						{
							label: "Con diagnósticos",
							value: statsQuery.data.withDiagnostics,
							icon: AlertTriangleIcon,
							accent: "warning",
							description: statsQuery.data.truncated
								? "Primeros 1000 más recientes"
								: undefined,
						},
					]}
				/>
			) : null}

			<section className="flex flex-col gap-3">
				<CrudFilterPanel
					actions={
						<CrudSortToggle onChange={setSortDirection} value={sortDirection} />
					}
					activeAdvancedCount={activeAdvancedCount}
					advanced={
						<>
							{idFilters.map(([id, label, value, setter]) => (
								<Field key={id}>
									<FieldLabel htmlFor={`package-${id}`}>{label}</FieldLabel>
									<Input
										id={`package-${id}`}
										inputMode="numeric"
										onChange={(event) =>
											updateFilter(setter, event.target.value)
										}
										value={value}
									/>
								</Field>
							))}
							<Field>
								<FieldLabel htmlFor="package-created-from">Desde</FieldLabel>
								<Input
									id="package-created-from"
									onChange={(event) =>
										updateFilter(setCreatedFrom, event.target.value)
									}
									type="datetime-local"
									value={createdFrom}
								/>
							</Field>
							<Field>
								<FieldLabel htmlFor="package-created-to">Hasta</FieldLabel>
								<Input
									id="package-created-to"
									onChange={(event) =>
										updateFilter(setCreatedTo, event.target.value)
									}
									type="datetime-local"
									value={createdTo}
								/>
							</Field>
						</>
					}
					onReset={clearFilters}
					primary={
						<>
							<Field>
								<FieldLabel htmlFor="package-search">Buscar</FieldLabel>
								<div className="relative">
									<SearchIcon className="pointer-events-none absolute top-1/2 left-2 size-3.5 -translate-y-1/2 text-muted-foreground" />
									<Input
										className="pl-8"
										id="package-search"
										onChange={(event) =>
											updateFilter(setSearchTerm, event.target.value)
										}
										placeholder="Paquete, tracking o envío"
										value={searchTerm}
									/>
								</div>
							</Field>
							<Field>
								<FieldLabel htmlFor="package-status">Estado</FieldLabel>
								<Select
									id="package-status"
									onChange={(event) =>
										updateFilter(
											setStatus,
											event.target.value as PackageStatus | "all",
										)
									}
									value={status}
								>
									<option value={allValue}>Todos</option>
									{packageStatusOptions.map((option) => (
										<option key={option.value} value={option.value}>
											{option.label}
										</option>
									))}
								</Select>
							</Field>
							<Field>
								<FieldLabel htmlFor="package-leg">Pata</FieldLabel>
								<Select
									id="package-leg"
									onChange={(event) =>
										updateFilter(
											setLeg,
											event.target.value as PackageLeg | "all",
										)
									}
									value={leg}
								>
									<option value={allValue}>Todas</option>
									{packageLegOptions.map((option) => (
										<option key={option.value} value={option.value}>
											{option.label}
										</option>
									))}
								</Select>
							</Field>
							<Field>
								<FieldLabel htmlFor="package-diagnostics">
									Diagnósticos
								</FieldLabel>
								<Select
									id="package-diagnostics"
									onChange={(event) =>
										updateFilter(
											setDiagnosticState,
											event.target.value as DiagnosticState,
										)
									}
									value={diagnosticState}
								>
									<option value="all">Todos</option>
									<option value="withDiagnostics">Con diagnósticos</option>
									<option value="withoutDiagnostics">Sin diagnósticos</option>
								</Select>
							</Field>
						</>
					}
				/>

				<CrudPaginationBar
					isLoading={listQuery.isLoading}
					onPageChange={setPage}
					onPageSizeChange={(value) => updateFilter(setPageSize, value)}
					page={page}
					pageCount={listQuery.data?.pageCount ?? 0}
					pageSize={pageSize}
					total={listQuery.data?.total ?? 0}
					totalLabel={{ singular: "paquete", plural: "paquetes" }}
					truncated={listQuery.data?.truncated}
				/>

				{renderTable()}
			</section>

			<PackageDetailDialog
				errorMessage={detailQuery.error?.message}
				isLoading={detailQuery.isFetching}
				onAction={(command) => {
					if (selectedPackageId !== null) {
						commands.run(command, selectedPackageId);
					}
				}}
				onOpenChange={(open) => {
					if (!open) setSelectedPackageId(null);
				}}
				open={selectedPackageId !== null}
				pkg={detailQuery.data}
			/>

			{commands.dialogs}
		</CrudPageShell>
	);
}
