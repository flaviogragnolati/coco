"use client";

import { TriangleAlertIcon } from "lucide-react";

import type { OperationBoard } from "~/shared/common/admin-crud/operation-board.types";
import { BoardPendingList, type BoardRowHandlers } from "./board-pending-row";
import { BoardStation } from "./board-station";
import { attentionRow } from "./operation-board.mappers";

type Attention = OperationBoard["attention"];

export const attentionCount = (attention: Attention) =>
	attention.items.length + attention.overflow;

/** Records that left the normal path, each with what brings it back. */
export function AttentionBlock({
	attention,
	now,
	...handlers
}: BoardRowHandlers & { attention: Attention; now: Date }) {
	if (attention.items.length === 0) return null;

	return (
		<BoardStation
			count={attentionCount(attention)}
			description="Registros demorados, fallidos o con un diagnóstico crítico."
			icon={TriangleAlertIcon}
			overflow={attention.overflow}
			title="Requiere atención"
			tone="destructive"
		>
			<BoardPendingList
				rows={attention.items.map((item) => attentionRow(item, now))}
				{...handlers}
			/>
		</BoardStation>
	);
}
