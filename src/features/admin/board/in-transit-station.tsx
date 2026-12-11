"use client";

import { entityIcon } from "~/features/admin/shell/entity-icons";
import type { OperationBoard } from "~/shared/common/admin-crud/operation-board.types";
import { BoardPendingList, type BoardRowHandlers } from "./board-pending-row";
import { BoardEmptyLine, BoardStation } from "./board-station";
import { shipmentRow } from "./operation-board.mappers";

type Group = OperationBoard["stations"]["inTransit"];

export const inTransitCount = (group: Group) =>
	group.items.length + group.overflow;

export function InTransitStation({
	index,
	group,
	now,
	...handlers
}: BoardRowHandlers & { index: number; group: Group; now: Date }) {
	return (
		<BoardStation
			count={inTransitCount(group)}
			description="Envíos internos del proveedor al depósito."
			icon={entityIcon.shipment}
			index={index}
			overflow={group.overflow}
			title="En viaje"
			viewAllHref="/admin/shipments?type=internalTransfer"
		>
			{group.items.length > 0 ? (
				<BoardPendingList
					rows={group.items.map((item) => shipmentRow(item, now))}
					{...handlers}
				/>
			) : (
				<BoardEmptyLine />
			)}
		</BoardStation>
	);
}
