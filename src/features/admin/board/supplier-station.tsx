"use client";

import { entityIcon } from "~/features/admin/shell/entity-icons";
import type { OperationBoard } from "~/shared/common/admin-crud/operation-board.types";
import { BoardPendingList, type BoardRowHandlers } from "./board-pending-row";
import { BoardEmptyLine, BoardStation } from "./board-station";
import { supplierOrderRow } from "./operation-board.mappers";

type Group = OperationBoard["stations"]["supplier"];

export const supplierCount = (group: Group) =>
	group.items.length + group.overflow;

export function SupplierStation({
	index,
	group,
	now,
	...handlers
}: BoardRowHandlers & { index: number; group: Group; now: Date }) {
	return (
		<BoardStation
			count={supplierCount(group)}
			description="Órdenes a pedir, confirmar o despachar con el proveedor."
			icon={entityIcon.supplierOrder}
			index={index}
			overflow={group.overflow}
			title="Proveedor"
			viewAllHref="/admin/supplier-orders"
		>
			{group.items.length > 0 ? (
				<BoardPendingList
					rows={group.items.map((item) => supplierOrderRow(item, now))}
					{...handlers}
				/>
			) : (
				<BoardEmptyLine />
			)}
		</BoardStation>
	);
}
