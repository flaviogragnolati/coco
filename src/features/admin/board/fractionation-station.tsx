"use client";

import { entityIcon } from "~/features/admin/shell/entity-icons";
import type { OperationBoard } from "~/shared/common/admin-crud/operation-board.types";
import { BoardPendingList, type BoardRowHandlers } from "./board-pending-row";
import { BoardEmptyLine, BoardStation } from "./board-station";
import { packageRow } from "./operation-board.mappers";

type Group = OperationBoard["stations"]["fractionation"];

export const fractionationCount = (group: Group) =>
	group.items.length + group.overflow;

export function FractionationStation({
	index,
	group,
	now,
	...handlers
}: BoardRowHandlers & { index: number; group: Group; now: Date }) {
	return (
		<BoardStation
			count={fractionationCount(group)}
			description="Paquetes recibidos en el depósito que falta fraccionar."
			icon={entityIcon.package}
			index={index}
			overflow={group.overflow}
			title="Fraccionamiento"
			viewAllHref="/admin/packages?status=received&leg=inbound"
		>
			{group.items.length > 0 ? (
				<BoardPendingList
					rows={group.items.map((item) => packageRow(item, now))}
					{...handlers}
				/>
			) : (
				<BoardEmptyLine />
			)}
		</BoardStation>
	);
}
