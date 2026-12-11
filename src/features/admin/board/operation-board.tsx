"use client";

import { CircleCheckBigIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Alert, AlertDescription } from "~/components/ui/alert";
import { Surface } from "~/components/ui/surface";
import {
	CrudErrorState,
	CrudLoadingState,
} from "~/features/admin/crud/_components/crud-state";
import { operationActionLabelMap } from "~/features/admin/crud/operation/operation.mappers";
import { useOperationCommands } from "~/features/admin/crud/operation/operation-commands";
import { useRollOverCommands } from "~/features/admin/crud/operation/roll-over-commands";
import { packageActionLabelMap } from "~/features/admin/crud/package/package.mappers";
import { usePackageCommands } from "~/features/admin/crud/package/package-commands";
import { usePaymentCommands } from "~/features/admin/crud/payment/payment-commands";
import { shipmentActionLabelMap } from "~/features/admin/crud/shipment/shipment.mappers";
import { useShipmentCommands } from "~/features/admin/crud/shipment/shipment-commands";
import { supplierOrderActionLabelMap } from "~/features/admin/crud/supplier-order/supplier-order.mappers";
import { useSupplierOrderCommands } from "~/features/admin/crud/supplier-order/supplier-order-commands";
import {
	type AdminEntity,
	entityDetailHref,
} from "~/features/admin/shell/entity-icons";
import {
	formatClosingDate,
	formatTimeUntilClosing,
} from "~/shared/common/weekly-closing";
import { api } from "~/trpc/react";
import { AttentionBlock, attentionCount } from "./attention-block";
import type { BoardRowHandlers } from "./board-pending-row";
import {
	type BoardRecord,
	BoardRecordSheet,
	isSheetEntity,
} from "./board-record-sheet";
import { DeliveryStation, deliveryCount } from "./delivery-station";
import {
	FractionationStation,
	fractionationCount,
} from "./fractionation-station";
import { InTransitStation, inTransitCount } from "./in-transit-station";
import type { BoardRow } from "./operation-board.mappers";
import { PaymentsStation, paymentsCount } from "./payments-station";
import { SupplierStation, supplierCount } from "./supplier-station";
import {
	WeeklyClosingStation,
	weeklyClosingCount,
} from "./weekly-closing-station";

/** A row's action key is a plain string; this narrows it to an entity's commands. */
function isCommand<TKey extends string>(
	labels: Record<TKey, string>,
	key: string,
): key is TKey {
	return Object.hasOwn(labels, key);
}

/**
 * The whole fulfilment path on one screen: what is waiting at each station and
 * the command that moves it on. It only launches what the server declared; the
 * refreshed query, not the cache, is what moves a record to its next station.
 */
export function OperationBoard() {
	const boardQuery = api.admin.operationBoard.get.useQuery(undefined, {
		refetchInterval: 60_000,
		refetchOnWindowFocus: true,
	});

	const router = useRouter();
	const [record, setRecord] = useState<BoardRecord | null>(null);

	const payments = usePaymentCommands();
	// The sheet follows the operation a command leaves behind.
	const showsOperation = (id: number) =>
		record?.entity === "operation" && record.id === id;
	const operations = useOperationCommands({
		onNewOperation: (id) => {
			if (record?.entity === "operation")
				setRecord({ entity: "operation", id });
		},
		onDeleted: (id) => {
			if (showsOperation(id)) setRecord(null);
		},
	});
	const supplierOrders = useSupplierOrderCommands();
	const shipments = useShipmentCommands();
	// Fractionating or splitting replaces the package the sheet may be showing.
	const packages = usePackageCommands({
		onPackagesReplaced: () => setRecord(null),
	});
	const rollOvers = useRollOverCommands();

	const onAction = (row: BoardRow, key: string) => {
		const { target } = row;
		if (!target) return;

		switch (target.entity) {
			case "payment":
				// Verifying and settling are the same dialog.
				payments.settle(target.attempt);
				return;
			case "operation":
				if (isCommand(operationActionLabelMap, key))
					operations.run(key, target.id);
				return;
			case "supplierOrder":
				if (isCommand(supplierOrderActionLabelMap, key))
					supplierOrders.run(key, target.id);
				return;
			case "shipment":
				if (isCommand(shipmentActionLabelMap, key))
					shipments.run(key, target.id);
				return;
			case "package":
				if (isCommand(packageActionLabelMap, key)) packages.run(key, target.id);
				return;
			case "rollOver":
				rollOvers.resolve(target.id, target.rollOver);
				return;
		}
	};

	const openRecord = (entity: AdminEntity, id: number) => {
		if (isSheetEntity(entity)) setRecord({ entity, id });
		else router.push(entityDetailHref(entity, id));
	};

	const dialogs = (
		<>
			<BoardRecordSheet
				commands={{
					operation: operations.run,
					supplierOrder: supplierOrders.run,
					package: packages.run,
					shipment: shipments.run,
					resolveRollOver: rollOvers.resolve,
				}}
				onClose={() => setRecord(null)}
				onOpenRecord={openRecord}
				record={record}
			/>
			{payments.dialogs}
			{operations.dialogs}
			{supplierOrders.dialogs}
			{shipments.dialogs}
			{packages.dialogs}
			{rollOvers.dialogs}
		</>
	);

	// A failed background refresh keeps the last board, and any dialog open on it.
	if (boardQuery.data === undefined) {
		return boardQuery.isError ? (
			<CrudErrorState message={boardQuery.error.message} />
		) : (
			<CrudLoadingState rows={6} />
		);
	}

	const board = boardQuery.data;
	const { stations } = board;
	const now = board.generatedAt;
	const handlers: BoardRowHandlers = {
		onAction,
		onOpen: (row) => openRecord(row.entity, row.id),
	};

	const total =
		attentionCount(board.attention) +
		paymentsCount(stations.payments) +
		stations.payments.awaiting.items.length +
		weeklyClosingCount(stations.weeklyClosing) +
		supplierCount(stations.supplier) +
		inTransitCount(stations.inTransit) +
		fractionationCount(stations.fractionation) +
		deliveryCount(stations.delivery);

	return (
		<div className="flex flex-col gap-4">
			{boardQuery.isError ? (
				<Alert variant="warning">
					<AlertDescription>
						No se pudo actualizar el tablero; se muestra la última lectura.
					</AlertDescription>
				</Alert>
			) : null}
			<p className="text-muted-foreground text-sm">
				Próximo cierre semanal:{" "}
				<span className="font-medium text-foreground">
					{formatClosingDate(board.weeklyClosing.next)}
				</span>{" "}
				· {formatTimeUntilClosing(now, board.weeklyClosing.next)}
			</p>
			{total === 0 ? (
				<Surface
					className="flex items-center gap-3"
					tone="success"
					variant="tinted"
				>
					<CircleCheckBigIcon aria-hidden className="size-5 text-success" />
					<div>
						<p className="font-semibold text-sm">Todo al día</p>
						<p className="text-muted-foreground text-xs">
							No hay nada pendiente en ninguna estación.
						</p>
					</div>
				</Surface>
			) : null}
			<AttentionBlock attention={board.attention} now={now} {...handlers} />
			<PaymentsStation
				index={1}
				now={now}
				payments={stations.payments}
				{...handlers}
			/>
			<WeeklyClosingStation
				closing={stations.weeklyClosing}
				index={2}
				now={now}
				onCreateOperation={operations.create}
				{...handlers}
			/>
			<SupplierStation
				group={stations.supplier}
				index={3}
				now={now}
				{...handlers}
			/>
			<InTransitStation
				group={stations.inTransit}
				index={4}
				now={now}
				{...handlers}
			/>
			<FractionationStation
				group={stations.fractionation}
				index={5}
				now={now}
				{...handlers}
			/>
			<DeliveryStation
				delivery={stations.delivery}
				index={6}
				now={now}
				onBuildShipment={shipments.createEndUser}
				{...handlers}
			/>
			{dialogs}
		</div>
	);
}
