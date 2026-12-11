"use client";

import Link from "next/link";
import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
} from "~/components/ui/accordion";
import { CrudAvailableAction } from "~/features/admin/crud/_components/crud-available-action";
import { IdTooltip } from "~/features/admin/crud/_components/crud-cell-tooltips";
import {
	DetailDiagnosticList,
	DetailEmpty,
	DetailField,
	DetailGrid,
	DetailItem,
	DetailMetrics,
	DetailSection,
	DetailSectionTitle,
} from "~/features/admin/crud/_components/crud-detail";
import { CrudDetailDialogShell } from "~/features/admin/crud/_components/crud-detail-dialog-shell";
import {
	type OpenRecord,
	RecordNextStep,
	RecordOtherActions,
	RecordProgress,
	RecordRelated,
} from "~/features/admin/crud/_components/crud-record-detail";
import { StatusChip } from "~/features/admin/crud/_components/crud-status-chip";
import { presentSplit } from "~/features/admin/crud/_lib/command-presentation";
import {
	lotItemStatusConfig,
	lotStatusConfig,
} from "~/features/admin/crud/lot/lot.mappers";
import type {
	SupplierOrderCommandKey,
	SupplierOrderDetail,
} from "~/shared/common/admin-crud/supplier-order.types";
import { formatDateTimeShort } from "~/shared/common/date.helpers";
import { splitRecordActions } from "~/shared/common/fulfillment-next-step";
import {
	supplierOrderActionLabelMap,
	supplierOrderActionPresentation,
	supplierOrderStatusConfig,
} from "./supplier-order.mappers";
import { supplierOrderProgress } from "./supplier-order.progress";

type SupplierOrderLotItem =
	SupplierOrderDetail["lots"][number]["lotItems"][number];

function Fechas({ order }: { order: SupplierOrderDetail }) {
	const hasMilestones = Boolean(
		order.requestedAt || order.confirmedAt || order.cancelledAt,
	);

	return (
		<DetailField
			hint={
				hasMilestones ? (
					<span className="flex flex-col gap-0.5">
						{order.requestedAt ? (
							<span>
								Solicitada {formatDateTimeShort(new Date(order.requestedAt))}
							</span>
						) : null}
						{order.confirmedAt ? (
							<span>
								Confirmada {formatDateTimeShort(new Date(order.confirmedAt))}
							</span>
						) : null}
						{order.cancelledAt ? (
							<span>
								Cancelada {formatDateTimeShort(new Date(order.cancelledAt))}
							</span>
						) : null}
					</span>
				) : undefined
			}
			label="Fechas"
		>
			<span className="font-normal">
				Creada {formatDateTimeShort(new Date(order.createdAt))}
			</span>
		</DetailField>
	);
}

function Resumen({ order }: { order: SupplierOrderDetail }) {
	return (
		<div className="flex flex-col gap-3">
			<DetailMetrics
				columns={2}
				items={[
					{
						label: "Líneas activas",
						value: `${order.liveLotItemCount} / ${order.lotItemCount}`,
					},
					{ label: "Cantidad activa", value: order.liveLotItemQuantity },
					{ label: "Cantidad total", value: order.lotItemQuantity },
				]}
			/>

			<DetailSection title="Datos de la orden">
				<DetailGrid columns={2}>
					<DetailField
						hint={<IdTooltip id={order.supplier.id} label="Proveedor" />}
						label="Proveedor"
					>
						{order.supplier.name}
					</DetailField>
					<DetailField label="Referencia externa">
						{order.externalReference ?? "—"}
					</DetailField>
					<Fechas order={order} />
				</DetailGrid>
			</DetailSection>

			<DetailSection title="Diagnósticos">
				<DetailDiagnosticList diagnostics={order.diagnostics} />
			</DetailSection>
		</div>
	);
}

function LineaDemanda({
	lotItem,
	onCancelLine,
}: {
	lotItem: SupplierOrderLotItem;
	onCancelLine?: (lotItem: SupplierOrderLotItem) => void;
}) {
	return (
		<DetailItem>
			<div className="flex flex-wrap items-start justify-between gap-2">
				<div className="flex flex-col gap-1.5">
					<p className="font-medium">
						<span className="font-mono text-muted-foreground text-xs">
							{lotItem.code}
						</span>{" "}
						{lotItem.product.name}
					</p>
					<div className="flex flex-wrap items-center gap-2">
						<StatusChip config={lotItemStatusConfig[lotItem.status]} />
						<span className="text-muted-foreground text-xs">
							Destino {lotItem.destination.name}
						</span>
					</div>
				</div>
				<div className="flex flex-wrap items-center justify-end gap-3">
					<div className="text-right">
						<p className="font-semibold text-sm tabular-nums">
							{lotItem.quantity}{" "}
							<span className="font-normal text-muted-foreground">
								{lotItem.product.unit}
							</span>
						</p>
						<p className="text-muted-foreground text-xs tabular-nums">
							Despachado {lotItem.dispatchedQuantity} · pendiente{" "}
							{lotItem.remainingQuantity}
						</p>
					</div>
					{onCancelLine && lotItem.status !== "cancelled" ? (
						<CrudAvailableAction
							enabled
							label={supplierOrderActionLabelMap.cancelLine}
							onClick={() => onCancelLine(lotItem)}
							presentation={supplierOrderActionPresentation.cancelLine}
							size="sm"
						/>
					) : null}
				</div>
			</div>

			{lotItem.demandAllocations.length === 0 ? (
				<DetailEmpty className="mt-3">Sin demanda asignada</DetailEmpty>
			) : (
				<ul className="mt-3 flex flex-col divide-y border-t text-xs">
					{lotItem.demandAllocations.map((allocation) => (
						<li
							className="grid grid-cols-[2rem_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 py-2 last:pb-0"
							key={allocation.id}
						>
							{/* Absorption order: who a cut takes from first (LIFO by payment). */}
							<span className="text-muted-foreground tabular-nums">
								#{allocation.absorptionOrder + 1}
							</span>
							<Link
								className="break-all font-medium font-mono underline-offset-4 hover:underline"
								href={`/admin/tracking?cartItemId=${allocation.cartItem.id}`}
							>
								{allocation.cartItem.cart.code} / {allocation.cartItem.code}
							</Link>
							<span className="text-right tabular-nums">
								{allocation.quantity}
							</span>
							<span className="col-span-2 col-start-2 text-muted-foreground">
								{allocation.paidAt
									? `Pagado ${formatDateTimeShort(new Date(allocation.paidAt))}`
									: "Sin pago resuelto"}
							</span>
						</li>
					))}
				</ul>
			)}
		</DetailItem>
	);
}

function Lineas({
	order,
	onCancelLine,
}: {
	order: SupplierOrderDetail;
	onCancelLine?: (lotItem: SupplierOrderLotItem) => void;
}) {
	if (order.lots.length === 0) {
		return <DetailEmpty>Sin lotes asociados</DetailEmpty>;
	}

	return (
		<Accordion
			className="w-full"
			defaultValue={order.lots.map((lot) => `lot-${lot.id}`)}
			type="multiple"
		>
			{order.lots.map((lot) => (
				<AccordionItem key={lot.id} value={`lot-${lot.id}`}>
					<AccordionTrigger>
						<span className="flex flex-wrap items-center gap-2">
							<span className="font-mono">{lot.code}</span>
							<StatusChip config={lotStatusConfig[lot.status]} />
							<span className="text-muted-foreground text-xs tabular-nums">
								{lot.operation.code} · {lot.lotItems.length} línea(s)
							</span>
						</span>
					</AccordionTrigger>
					<AccordionContent className="flex flex-col gap-2">
						{lot.lotItems.map((lotItem) => (
							<LineaDemanda
								key={lotItem.id}
								lotItem={lotItem}
								onCancelLine={onCancelLine}
							/>
						))}
					</AccordionContent>
				</AccordionItem>
			))}
		</Accordion>
	);
}

export function SupplierOrderDetailDialog({
	open,
	supplierOrder,
	isLoading,
	errorMessage,
	onOpenChange,
	onCommand,
	onOpenRecord,
}: {
	open: boolean;
	supplierOrder?: SupplierOrderDetail;
	isLoading: boolean;
	errorMessage?: string;
	onOpenChange: (open: boolean) => void;
	onCommand: (
		key: SupplierOrderCommandKey,
		options?: { lotItemId?: number },
	) => void;
	onOpenRecord?: OpenRecord;
}) {
	const split = supplierOrder
		? presentSplit(
				splitRecordActions("supplierOrder", supplierOrder),
				supplierOrderActionLabelMap,
				supplierOrderActionPresentation,
			)
		: null;
	const nextStep = split?.nextStep ?? null;
	const canCancelLine =
		supplierOrder?.availableActions.find(
			(entry) => entry.action === "cancelLine",
		)?.enabled ?? false;

	// Only a key the server declared for this order is ever run.
	const runDeclared = (key: string) => {
		const entry = supplierOrder?.availableActions.find(
			(candidate) => candidate.action === key,
		);
		if (entry) onCommand(entry.action);
	};

	return (
		<CrudDetailDialogShell
			description="Líneas, demanda asignada y acciones sobre la orden."
			entity="supplierOrder"
			errorMessage={errorMessage}
			isLoading={isLoading}
			onOpenChange={onOpenChange}
			open={open}
			status={
				supplierOrder ? (
					<StatusChip
						config={supplierOrderStatusConfig[supplierOrder.status]}
					/>
				) : null
			}
			surface="sheet"
			title={
				supplierOrder ? supplierOrder.code : "Detalle de orden de proveedor"
			}
		>
			{supplierOrder && split ? (
				<div className="flex flex-col gap-4">
					<RecordProgress progress={supplierOrderProgress(supplierOrder)} />
					<RecordNextStep
						nextStep={nextStep}
						onRun={() => {
							if (nextStep) onCommand(nextStep.key);
						}}
					/>
					<RecordOtherActions
						// A line cancel means nothing without its line: it runs from the lines below.
						actions={split.others.filter(
							(action) => action.key !== "cancelLine",
						)}
						onSelect={runDeclared}
					/>
					<RecordRelated
						groups={[
							{
								label: "Operación",
								refs: supplierOrder.operations.map((operation) => ({
									entity: "operation",
									code: operation.code,
									id: operation.id,
								})),
							},
							{
								label: "Lotes",
								refs: supplierOrder.lots.map((lot) => ({
									entity: "lot",
									code: lot.code,
									id: lot.id,
								})),
							},
						]}
						onOpenRecord={onOpenRecord}
					/>
					<Resumen order={supplierOrder} />
					<section className="flex flex-col gap-1">
						<DetailSectionTitle>Líneas por lote</DetailSectionTitle>
						<Lineas
							onCancelLine={
								canCancelLine
									? (lotItem) =>
											onCommand("cancelLine", { lotItemId: lotItem.id })
									: undefined
							}
							order={supplierOrder}
						/>
					</section>
				</div>
			) : null}
		</CrudDetailDialogShell>
	);
}
