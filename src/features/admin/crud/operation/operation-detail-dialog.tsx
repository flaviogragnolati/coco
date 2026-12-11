"use client";

import { HistoryIcon } from "lucide-react";
import Link from "next/link";

import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
} from "~/components/ui/accordion";
import { Alert, AlertDescription, AlertTitle } from "~/components/ui/alert";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { IdTooltip } from "~/features/admin/crud/_components/crud-cell-tooltips";
import {
	DetailDatesField,
	DetailDiagnosticList,
	DetailEmpty,
	DetailField,
	DetailGrid,
	DetailItem,
	DetailMetrics,
	DetailSection,
} from "~/features/admin/crud/_components/crud-detail";
import { CrudDetailDialogShell } from "~/features/admin/crud/_components/crud-detail-dialog-shell";
import { JsonPreview } from "~/features/admin/crud/_components/crud-json-preview";
import {
	type OpenRecord,
	RecordNextStep,
	RecordOtherActions,
	RecordProgress,
	RecordRelated,
	type RelatedGroup,
} from "~/features/admin/crud/_components/crud-record-detail";
import { StatusChip } from "~/features/admin/crud/_components/crud-status-chip";
import { EntityRef } from "~/features/admin/crud/_components/entity-ref";
import {
	familyOutlineVariant,
	presentSplit,
	rollOverActionLabelMap,
	rollOverActionPresentation,
} from "~/features/admin/crud/_lib/command-presentation";
import {
	lotItemStatusConfig,
	lotStatusConfig,
} from "~/features/admin/crud/lot/lot.mappers";
import { supplierOrderStatusConfig } from "~/features/admin/crud/supplier-order/supplier-order.mappers";
import { entityIcon } from "~/features/admin/shell/entity-icons";
import type {
	OperationCommandKey,
	OperationDetail,
} from "~/shared/common/admin-crud/operation.types";
import { formatDateTimeShort } from "~/shared/common/date.helpers";
import { splitRecordActions } from "~/shared/common/fulfillment-next-step";
import {
	operationActionLabelMap,
	operationActionPresentation,
	operationStatusConfig,
	operationStrategyConfig,
	rollOverStageLabelMap,
	rollOverStatusConfig,
} from "./operation.mappers";
import { operationProgress } from "./operation.progress";

type OperationRollOver = OperationDetail["rollOvers"][number];

type OperationLot = OperationDetail["lots"][number];

function Datos({ operation }: { operation: OperationDetail }) {
	return (
		<DetailSection title="Datos de la operación">
			<DetailGrid columns={2}>
				<DetailField
					hint={`hasta ${formatDateTimeShort(operation.to)}`}
					label="Ventana"
				>
					{formatDateTimeShort(operation.from)}
				</DetailField>
				<DetailField
					hint={
						operation.destination ? (
							<IdTooltip id={operation.destination.id} label="Destino" />
						) : undefined
					}
					label="Destino"
				>
					{operation.destination?.name ?? "Sin destino"}
				</DetailField>
				<DetailDatesField
					createdAt={operation.createdAt}
					feminine
					updatedAt={operation.updatedAt}
				/>
				<DetailField
					hint={
						operation.triggeredByUser
							? `por ${operation.triggeredByUser.name}`
							: undefined
					}
					label="Finalización"
				>
					<span className="font-normal">
						{operation.finishedAt
							? `Finalizada ${formatDateTimeShort(operation.finishedAt)}`
							: "Sin finalizar"}
					</span>
				</DetailField>
				<DetailField label="Identificador">
					<IdTooltip id={operation.id} label="Operación" />
				</DetailField>
				{operation.notes ? (
					<DetailField className="sm:col-span-2" label="Notas">
						<span className="font-normal">{operation.notes}</span>
					</DetailField>
				) : null}
			</DetailGrid>
		</DetailSection>
	);
}

function Metrics({ operation }: { operation: OperationDetail }) {
	return (
		<DetailMetrics
			columns={2}
			items={[
				{
					label: "Elegible",
					value: operation.eligibleQuantity,
					hint: `${operation.eligibleItemCount} items`,
				},
				{
					label: "Asignada",
					value: operation.assignedQuantity,
					hint: `${operation.assignedItemCount} items`,
				},
				{
					label: "Rollover",
					value: operation.rollOverQuantity,
					hint: `${operation.rollOverItemCount} items`,
				},
				{
					label: "Salidas",
					value: String(operation.lotCount),
					hint: `${operation.supplierOrderCount} órdenes`,
				},
			]}
		/>
	);
}

function Diagnostics({ operation }: { operation: OperationDetail }) {
	if (operation.diagnostics.length === 0) return null;

	return (
		<DetailSection title="Diagnósticos">
			<DetailDiagnosticList diagnostics={operation.diagnostics} />
		</DetailSection>
	);
}

/** Lists narrowed to the operation, for what has no record of its own here. */
function ListLinks({ operation }: { operation: OperationDetail }) {
	const RollOverIcon = entityIcon.rollOver;
	const LotIcon = entityIcon.lot;
	const SupplierOrderIcon = entityIcon.supplierOrder;

	return (
		<>
			<Button asChild size="sm" variant="outline">
				<Link href={`/admin/lots?operationId=${operation.id}`}>
					<LotIcon aria-hidden data-icon="inline-start" />
					Ver lotes
				</Link>
			</Button>
			<Button asChild size="sm" variant="outline">
				<Link href={`/admin/supplier-orders?operationId=${operation.id}`}>
					<SupplierOrderIcon aria-hidden data-icon="inline-start" />
					Ver órdenes
				</Link>
			</Button>
			<Button asChild size="sm" variant="outline">
				<Link href={`/admin/roll-overs?operationId=${operation.id}`}>
					<RollOverIcon aria-hidden data-icon="inline-start" />
					Ver rollovers
				</Link>
			</Button>
			<Button asChild size="sm" variant="outline">
				<Link href={`/admin/tracking?operationId=${operation.id}`}>
					<HistoryIcon aria-hidden data-icon="inline-start" />
					Ver tracking
				</Link>
			</Button>
		</>
	);
}

function relatedGroups(operation: OperationDetail): RelatedGroup[] {
	return [
		{
			label: "Órdenes de proveedor",
			refs: operation.supplierOrders.map((order) => ({
				entity: "supplierOrder",
				code: order.code,
				id: order.id,
				hint: supplierOrderStatusConfig[order.status].label,
			})),
		},
		{
			label: "Lotes",
			refs: operation.lots.map((lot) => ({
				entity: "lot",
				code: lot.code,
				id: lot.id,
				hint: lotStatusConfig[lot.status].label,
			})),
		},
	];
}

function LotSection({
	lot,
	onOpenRecord,
}: {
	lot: OperationLot;
	onOpenRecord?: OpenRecord;
}) {
	return (
		<DetailItem className="flex flex-col gap-3">
			<div className="flex flex-wrap items-start justify-between gap-2">
				<div className="flex flex-col gap-1">
					<EntityRef
						code={lot.code}
						entity="lot"
						id={lot.id}
						onOpen={
							onOpenRecord ? () => onOpenRecord("lot", lot.id) : undefined
						}
					/>
					<span className="text-muted-foreground text-xs">
						{lot.supplier.name}
					</span>
				</div>
				<div className="flex flex-wrap items-center gap-2">
					<StatusChip config={lotStatusConfig[lot.status]} />
					{lot.supplierOrder ? (
						<StatusChip
							config={supplierOrderStatusConfig[lot.supplierOrder.status]}
						/>
					) : (
						<Badge variant="outline">Sin orden de proveedor</Badge>
					)}
				</div>
			</div>

			{lot.lotItems.map((lotItem) => (
				<div className="flex flex-col gap-2 border-t pt-2" key={lotItem.id}>
					<div className="flex flex-wrap items-start justify-between gap-2">
						<div className="flex flex-col gap-0.5">
							<span className="font-medium text-sm">
								{lotItem.productSupplierTerms.product.name}
							</span>
							<span className="text-muted-foreground text-xs">
								<span className="font-mono">{lotItem.code}</span> · destino{" "}
								{lotItem.destination.name}
							</span>
						</div>
						<div className="flex items-center gap-2">
							<span className="font-semibold text-sm tabular-nums">
								{lotItem.quantity}{" "}
								<span className="font-normal text-muted-foreground">
									{lotItem.productSupplierTerms.product.unit}
								</span>
							</span>
							<StatusChip config={lotItemStatusConfig[lotItem.status]} />
						</div>
					</div>

					{lotItem.cartItemLotItems.length === 0 ? (
						<DetailEmpty>Sin demanda asignada</DetailEmpty>
					) : (
						<ul className="flex flex-col gap-1">
							{lotItem.cartItemLotItems.map((allocation) => (
								<li
									className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg bg-muted/40 px-2 py-1 text-xs"
									key={allocation.id}
								>
									<span className="min-w-0 flex-1 basis-32 font-medium">
										{allocation.cartItem.cart.user.name}
									</span>
									<Link
										className="font-mono underline-offset-4 hover:underline"
										href={`/admin/carts/${allocation.cartItem.cart.id}`}
									>
										{allocation.cartItem.cart.code} / {allocation.cartItem.code}
									</Link>
									<span className="ml-auto tabular-nums">
										{allocation.quantity}{" "}
										{lotItem.productSupplierTerms.product.unit}
									</span>
								</li>
							))}
						</ul>
					)}
				</div>
			))}
		</DetailItem>
	);
}

function Data({
	operation,
	onResolveRollOver,
	onOpenRecord,
}: {
	operation: OperationDetail;
	onResolveRollOver: (rollOver: OperationRollOver) => void;
	onOpenRecord?: OpenRecord;
}) {
	const ResolveIcon = rollOverActionPresentation.resolve.icon;

	return (
		<div className="flex flex-col gap-3">
			{operation.failureReason ? (
				<Alert variant="destructive">
					<AlertTitle>La ejecución falló</AlertTitle>
					<AlertDescription>{operation.failureReason}</AlertDescription>
				</Alert>
			) : null}

			<Metrics operation={operation} />
			<Datos operation={operation} />
			<Diagnostics operation={operation} />

			<Accordion
				className="w-full"
				// Lots are the substance of an operation, so they start open; the raw
				// payload stays collapsed behind "Datos técnicos".
				defaultValue={["lotes"]}
				type="multiple"
			>
				<AccordionItem value="lotes">
					<AccordionTrigger>Lotes ({operation.lots.length})</AccordionTrigger>
					<AccordionContent className="flex flex-col gap-2">
						{operation.lots.length === 0 ? (
							<DetailEmpty>La operación no generó lotes</DetailEmpty>
						) : (
							operation.lots.map((lot) => (
								<LotSection
									key={lot.id}
									lot={lot}
									onOpenRecord={onOpenRecord}
								/>
							))
						)}
					</AccordionContent>
				</AccordionItem>

				<AccordionItem value="ordenes">
					<AccordionTrigger>
						Órdenes de proveedor ({operation.supplierOrders.length})
					</AccordionTrigger>
					<AccordionContent className="flex flex-col gap-2">
						{operation.supplierOrders.length === 0 ? (
							<DetailEmpty>Sin órdenes de proveedor</DetailEmpty>
						) : (
							operation.supplierOrders.map((order) => (
								<DetailItem className="flex flex-col gap-1" key={order.id}>
									<div className="flex flex-wrap items-center justify-between gap-2">
										<EntityRef
											code={order.code}
											entity="supplierOrder"
											id={order.id}
											onOpen={
												onOpenRecord
													? () => onOpenRecord("supplierOrder", order.id)
													: undefined
											}
										/>
										<StatusChip
											config={supplierOrderStatusConfig[order.status]}
										/>
									</div>
									<p className="flex items-center gap-1 text-muted-foreground text-xs">
										{order.supplier.name}
										<IdTooltip id={order.id} label="Orden de proveedor" />
									</p>
								</DetailItem>
							))
						)}
					</AccordionContent>
				</AccordionItem>

				<AccordionItem value="rollovers">
					<AccordionTrigger>
						Rollovers ({operation.rollOvers.length})
					</AccordionTrigger>
					<AccordionContent className="flex flex-col gap-2">
						{operation.rollOvers.length === 0 ? (
							<DetailEmpty>Sin rollovers</DetailEmpty>
						) : (
							operation.rollOvers.map((rollOver) => (
								<DetailItem className="flex flex-col gap-1" key={rollOver.id}>
									<div className="flex flex-wrap items-center justify-between gap-2">
										<Link
											className="font-medium font-mono underline-offset-4 hover:underline"
											href={`/admin/carts/${rollOver.cartItem.cart.id}`}
										>
											{rollOver.cartItem.cart.code} / {rollOver.cartItem.code}
										</Link>
										<StatusChip
											config={rollOverStatusConfig[rollOver.status]}
										/>
									</div>
									<p className="text-muted-foreground text-xs tabular-nums">
										{rollOver.quantity}{" "}
										{rollOver.cartItem.productClientTerms.product.unit} ·{" "}
										{rollOverStageLabelMap[rollOver.stage]}
									</p>
									<p className="text-xs">{rollOver.reason}</p>
									{rollOver.status === "open" ? (
										<Button
											className="mt-1 self-start"
											onClick={() => onResolveRollOver(rollOver)}
											size="sm"
											type="button"
											variant={
												familyOutlineVariant[
													rollOverActionPresentation.resolve.family
												]
											}
										>
											<ResolveIcon aria-hidden data-icon="inline-start" />
											{rollOverActionLabelMap.resolve}
										</Button>
									) : null}
								</DetailItem>
							))
						)}
					</AccordionContent>
				</AccordionItem>

				<AccordionItem value="tecnico">
					<AccordionTrigger>Datos técnicos</AccordionTrigger>
					<AccordionContent className="overflow-x-auto">
						<JsonPreview emptyLabel="Sin resumen" value={operation.summary} />
					</AccordionContent>
				</AccordionItem>
			</Accordion>
		</div>
	);
}

function Body({
	operation,
	onCommand,
	onResolveRollOver,
	onOpenRecord,
}: {
	operation: OperationDetail;
	onCommand: (operation: OperationDetail, key: OperationCommandKey) => void;
	onResolveRollOver: (rollOver: OperationRollOver) => void;
	onOpenRecord?: OpenRecord;
}) {
	const { nextStep, others } = presentSplit(
		splitRecordActions("operation", operation),
		operationActionLabelMap,
		operationActionPresentation,
	);

	return (
		<>
			<RecordProgress progress={operationProgress(operation)} />
			<RecordNextStep
				nextStep={nextStep}
				onRun={() => {
					if (nextStep) onCommand(operation, nextStep.key);
				}}
			/>
			<RecordOtherActions
				actions={others}
				onSelect={(key) => {
					const entry = operation.availableActions.find(
						(candidate) => candidate.action === key,
					);
					if (entry) onCommand(operation, entry.action);
				}}
			>
				<ListLinks operation={operation} />
			</RecordOtherActions>
			<RecordRelated
				groups={relatedGroups(operation)}
				onOpenRecord={onOpenRecord}
			/>
			<Data
				onOpenRecord={onOpenRecord}
				onResolveRollOver={onResolveRollOver}
				operation={operation}
			/>
		</>
	);
}

export function OperationDetailDialog({
	open,
	operation,
	isLoading,
	errorMessage,
	onOpenChange,
	onCommand,
	onResolveRollOver,
	onOpenRecord,
}: {
	open: boolean;
	operation?: OperationDetail;
	isLoading?: boolean;
	errorMessage?: string;
	onOpenChange: (open: boolean) => void;
	onCommand: (operation: OperationDetail, key: OperationCommandKey) => void;
	onResolveRollOver: (rollOver: OperationRollOver) => void;
	onOpenRecord?: OpenRecord;
}) {
	return (
		<CrudDetailDialogShell
			description="Demanda agregada, lotes generados y demanda que quedó fuera."
			entity="operation"
			errorMessage={errorMessage}
			isLoading={isLoading}
			onOpenChange={onOpenChange}
			open={open}
			status={
				operation ? (
					<>
						<StatusChip config={operationStatusConfig[operation.status]} />
						<StatusChip config={operationStrategyConfig[operation.strategy]} />
						<Badge variant="outline">
							{operation.includeRollOver ? "Con rollovers" : "Sin rollovers"}
						</Badge>
					</>
				) : null
			}
			surface="sheet"
			title={operation ? operation.code : "Detalle de operación"}
		>
			{operation ? (
				<Body
					onCommand={onCommand}
					onOpenRecord={onOpenRecord}
					onResolveRollOver={onResolveRollOver}
					operation={operation}
				/>
			) : null}
		</CrudDetailDialogShell>
	);
}
