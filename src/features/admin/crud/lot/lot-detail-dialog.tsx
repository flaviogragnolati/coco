"use client";

import { HistoryIcon } from "lucide-react";
import Link from "next/link";
import { Button } from "~/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/tabs";
import { IdTooltip } from "~/features/admin/crud/_components/crud-cell-tooltips";
import {
	DetailDatesField,
	DetailDiagnosticList,
	DetailEmpty,
	DetailEventList,
	DetailField,
	DetailGrid,
	DetailItem,
	DetailMetrics,
	DetailSection,
} from "~/features/admin/crud/_components/crud-detail";
import { CrudDetailDialogShell } from "~/features/admin/crud/_components/crud-detail-dialog-shell";
import {
	type OpenRecord,
	RecordNextStep,
	RecordOtherActions,
	RecordProgress,
	RecordRelated,
	type RelatedGroup,
} from "~/features/admin/crud/_components/crud-record-detail";
import { StatusChip } from "~/features/admin/crud/_components/crud-status-chip";
import {
	entityDetailHref,
	entityIcon,
} from "~/features/admin/shell/entity-icons";
import type { LotDetail } from "~/shared/common/admin-crud/lot.types";
import { operationStatusConfig } from "../operation/operation.mappers";
import { supplierOrderStatusConfig } from "../supplier-order/supplier-order.mappers";
import { lotItemStatusConfig, lotStatusConfig } from "./lot.mappers";
import { lotProgress } from "./lot.progress";

/**
 * A lot is never commanded directly, it follows its supplier order (ADR 0003):
 * its next step is to go work on that order.
 */
function SiguientePaso({
	lot,
	onOpenRecord,
}: {
	lot: LotDetail;
	onOpenRecord?: OpenRecord;
}) {
	const order = lot.supplierOrder;

	if (!order) {
		return (
			<RecordNextStep emptyLabel="El lote todavía no tiene una orden de proveedor; cuando la tenga, se trabaja desde ahí." />
		);
	}

	const OrderIcon = entityIcon.supplierOrder;
	const content = (
		<>
			<OrderIcon aria-hidden data-icon="inline-start" />
			<span className="truncate">Ir a la orden de proveedor {order.code}</span>
		</>
	);

	return (
		<RecordNextStep>
			{onOpenRecord ? (
				<Button
					className="w-full"
					onClick={() => onOpenRecord("supplierOrder", order.id)}
					type="button"
				>
					{content}
				</Button>
			) : (
				<Button asChild className="w-full">
					<Link href={entityDetailHref("supplierOrder", order.id)}>
						{content}
					</Link>
				</Button>
			)}
		</RecordNextStep>
	);
}

function relatedGroups(lot: LotDetail): RelatedGroup[] {
	return [
		{
			label: "Orden de proveedor",
			refs: lot.supplierOrder
				? [
						{
							entity: "supplierOrder",
							code: lot.supplierOrder.code,
							id: lot.supplierOrder.id,
							hint: supplierOrderStatusConfig[lot.supplierOrder.status].label,
						},
					]
				: [],
		},
		{
			label: "Operación",
			refs: [
				{
					entity: "operation",
					code: lot.operation.code,
					id: lot.operation.id,
					hint: operationStatusConfig[lot.operation.status].label,
				},
			],
		},
	];
}

function Resumen({ lot }: { lot: LotDetail }) {
	return (
		<div className="flex flex-col gap-3">
			<DetailMetrics
				columns={2}
				items={[
					{ label: "Líneas", value: lot.lotItemQuantity },
					{ label: "Demanda", value: lot.demandAllocationQuantity },
					{ label: "Empaquetado", value: lot.packagedQuantity },
					{
						label: "Pendiente",
						value: lot.pendingQuantity,
						tone: Number(lot.pendingQuantity) > 0 ? "warning" : "default",
					},
				]}
			/>

			<DetailSection title="Datos del lote">
				<DetailGrid columns={2}>
					<DetailField
						hint={<IdTooltip id={lot.operation.id} label="Operación" />}
						label="Operación"
					>
						{lot.operation.code}
					</DetailField>
					<DetailField
						hint={lot.supplierOrder?.code ?? "Sin orden de proveedor"}
						label="Proveedor"
					>
						{lot.supplier.name}
					</DetailField>
					<DetailDatesField
						createdAt={lot.createdAt}
						updatedAt={lot.updatedAt}
					/>
				</DetailGrid>
			</DetailSection>
		</div>
	);
}

function Lineas({ lot }: { lot: LotDetail }) {
	if (lot.lotItems.length === 0) {
		return <DetailEmpty>Sin líneas de lote</DetailEmpty>;
	}

	return (
		<section className="flex flex-col gap-2">
			{lot.lotItems.map((item) => (
				<DetailItem key={item.id}>
					<div className="flex flex-wrap items-start justify-between gap-2">
						<div className="flex flex-col gap-1.5">
							<p className="font-medium">
								<span className="font-mono text-muted-foreground text-xs">
									{item.code}
								</span>{" "}
								{item.product.name}
							</p>
							<div className="flex flex-wrap items-center gap-2">
								<StatusChip config={lotItemStatusConfig[item.status]} />
								<span className="text-muted-foreground text-xs">
									Destino {item.destination.name}
								</span>
							</div>
						</div>
						<p className="font-semibold text-sm tabular-nums">
							{item.quantity}{" "}
							<span className="font-normal text-muted-foreground">
								{item.product.unit}
							</span>
						</p>
					</div>
					{item.demandAllocations.length > 0 ? (
						<ul className="mt-3 flex flex-col divide-y border-t text-xs">
							{item.demandAllocations.map((allocation) => (
								<li
									className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2 last:pb-0"
									key={allocation.id}
								>
									<Link
										className="font-medium font-mono underline-offset-4 hover:underline"
										href={`/admin/tracking?cartItemId=${allocation.cartItem.id}`}
									>
										{allocation.cartItem.cart.code} / {allocation.cartItem.code}
									</Link>
									<span className="ml-auto tabular-nums">
										{allocation.quantity}
									</span>
									<span className="w-full truncate text-muted-foreground">
										{allocation.cartItem.cart.user.email}
									</span>
								</li>
							))}
						</ul>
					) : null}
				</DetailItem>
			))}
		</section>
	);
}

function Actividad({ lot }: { lot: LotDetail }) {
	return (
		<div className="flex flex-col gap-3">
			<DetailSection title="Últimos eventos">
				<DetailEventList events={lot.trackingEvents} />
			</DetailSection>
			<DetailSection title="Diagnósticos">
				<DetailDiagnosticList diagnostics={lot.diagnostics} />
			</DetailSection>
		</div>
	);
}

export function LotDetailDialog({
	open,
	lot,
	isLoading,
	errorMessage,
	onOpenChange,
	onOpenRecord,
}: {
	open: boolean;
	lot?: LotDetail;
	isLoading: boolean;
	errorMessage?: string;
	onOpenChange: (open: boolean) => void;
	onOpenRecord?: OpenRecord;
}) {
	return (
		<CrudDetailDialogShell
			description="Líneas del lote, demanda asignada, empaque y diagnósticos. Solo lectura."
			entity="lot"
			errorMessage={errorMessage}
			isLoading={isLoading}
			onOpenChange={onOpenChange}
			open={open}
			status={lot ? <StatusChip config={lotStatusConfig[lot.status]} /> : null}
			surface="sheet"
			title={lot ? lot.code : "Detalle de lote"}
		>
			{lot ? (
				<>
					<RecordProgress progress={lotProgress(lot)} />
					<SiguientePaso lot={lot} onOpenRecord={onOpenRecord} />
					<RecordOtherActions actions={[]} onSelect={() => undefined}>
						<Button asChild size="sm" variant="outline">
							<Link href={`/admin/tracking?lotId=${lot.id}`}>
								<HistoryIcon aria-hidden data-icon="inline-start" />
								Ver tracking
							</Link>
						</Button>
					</RecordOtherActions>
					<RecordRelated
						groups={relatedGroups(lot)}
						onOpenRecord={onOpenRecord}
					/>
					<Tabs className="w-full" defaultValue="resumen">
						<TabsList className="flex-wrap" variant="line">
							<TabsTrigger value="resumen">Resumen</TabsTrigger>
							<TabsTrigger value="lineas">
								Líneas ({lot.lotItems.length})
							</TabsTrigger>
							<TabsTrigger value="actividad">Actividad</TabsTrigger>
						</TabsList>
						<TabsContent value="resumen">
							<Resumen lot={lot} />
						</TabsContent>
						<TabsContent value="lineas">
							<Lineas lot={lot} />
						</TabsContent>
						<TabsContent value="actividad">
							<Actividad lot={lot} />
						</TabsContent>
					</Tabs>
				</>
			) : null}
		</CrudDetailDialogShell>
	);
}
