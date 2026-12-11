"use client";

import { PackageCheckIcon } from "lucide-react";

import { Button } from "~/components/ui/button";
import { Surface } from "~/components/ui/surface";
import {
	createActionLabelMap,
	createActionPresentation,
	familyButtonVariant,
} from "~/features/admin/crud/_lib/command-presentation";
import type { ShipmentCreateEndUserInitial } from "~/features/admin/crud/shipment/shipment-create-end-user-dialog";
import type { OperationBoard } from "~/shared/common/admin-crud/operation-board.types";
import {
	BoardDenseList,
	BoardPendingList,
	type BoardRowHandlers,
} from "./board-pending-row";
import { BoardEmptyLine, BoardGroupTitle, BoardStation } from "./board-station";
import {
	type DeliveryGroup,
	deliveryGroups,
	packageRow,
	shipmentRow,
} from "./operation-board.mappers";

type Delivery = OperationBoard["stations"]["delivery"];

const total = (group: { items: unknown[]; overflow: number }) =>
	group.items.length + group.overflow;

export const deliveryCount = (delivery: Delivery) =>
	total(delivery.ready) +
	total(delivery.shipments) +
	total(delivery.awaitingCollection);

function ReadyGroup({
	group,
	onBuildShipment,
	...handlers
}: BoardRowHandlers & {
	group: DeliveryGroup;
	onBuildShipment: (initial: ShipmentCreateEndUserInitial) => void;
}) {
	const { initial } = group;
	const CreateIcon = createActionPresentation.endUserShipment.icon;

	return (
		<Surface
			className="flex flex-col gap-2.5 rounded-2xl"
			padding="sm"
			variant="outline"
		>
			<div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
				<div className="min-w-0">
					<p className="font-semibold text-sm">{group.label}</p>
					<p className="text-muted-foreground text-xs">
						{group.rows.length === 1
							? "1 paquete"
							: `${group.rows.length} paquetes`}
						{group.blockedReason ? ` · ${group.blockedReason}` : ""}
					</p>
				</div>
				{initial ? (
					<Button
						className="w-full sm:w-auto"
						onClick={() => onBuildShipment(initial)}
						type="button"
						variant={
							familyButtonVariant[
								createActionPresentation.endUserShipment.family
							]
						}
					>
						<CreateIcon aria-hidden data-icon="inline-start" />
						{createActionLabelMap.endUserShipment}
					</Button>
				) : null}
			</div>
			<BoardDenseList rows={group.rows} {...handlers} />
		</Surface>
	);
}

export function DeliveryStation({
	index,
	delivery,
	now,
	onBuildShipment,
	...handlers
}: BoardRowHandlers & {
	index: number;
	delivery: Delivery;
	now: Date;
	onBuildShipment: (initial: ShipmentCreateEndUserInitial) => void;
}) {
	const count = deliveryCount(delivery);

	return (
		<BoardStation
			count={count}
			description="Armar los envíos al cliente, seguirlos y confirmar los retiros."
			icon={PackageCheckIcon}
			index={index}
			overflow={
				delivery.ready.overflow +
				delivery.shipments.overflow +
				delivery.awaitingCollection.overflow
			}
			title="Entrega"
			viewAllHref="/admin/shipments?type=endUserDelivery"
		>
			{count === 0 ? <BoardEmptyLine /> : null}
			{delivery.ready.items.length > 0 ? (
				<section className="flex flex-col gap-2.5">
					<BoardGroupTitle count={total(delivery.ready)}>
						Listos para salir
					</BoardGroupTitle>
					{deliveryGroups(delivery.ready.items, now, {
						truncated: delivery.ready.overflow > 0,
					}).map((group) => (
						<ReadyGroup
							group={group}
							key={group.key}
							onBuildShipment={onBuildShipment}
							{...handlers}
						/>
					))}
				</section>
			) : null}
			{delivery.shipments.items.length > 0 ? (
				<section className="flex flex-col gap-2.5">
					<BoardGroupTitle count={total(delivery.shipments)}>
						Envíos en curso
					</BoardGroupTitle>
					<BoardPendingList
						rows={delivery.shipments.items.map((item) =>
							shipmentRow(item, now),
						)}
						{...handlers}
					/>
				</section>
			) : null}
			{delivery.awaitingCollection.items.length > 0 ? (
				<section className="flex flex-col gap-2.5">
					<BoardGroupTitle count={total(delivery.awaitingCollection)}>
						Esperando retiro
					</BoardGroupTitle>
					<BoardPendingList
						rows={delivery.awaitingCollection.items.map((item) =>
							packageRow(item, now),
						)}
						{...handlers}
					/>
				</section>
			) : null}
		</BoardStation>
	);
}
