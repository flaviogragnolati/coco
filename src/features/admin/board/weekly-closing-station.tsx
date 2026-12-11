"use client";

import { Button } from "~/components/ui/button";
import {
	createActionLabelMap,
	createActionPresentation,
	familyButtonVariant,
} from "~/features/admin/crud/_lib/command-presentation";
import { LateTransfersNotice } from "~/features/admin/crud/operation/late-transfers-notice";
import { entityIcon } from "~/features/admin/shell/entity-icons";
import type { OperationBoard } from "~/shared/common/admin-crud/operation-board.types";
import { formatDateNumeric } from "~/shared/common/date.helpers";
import { BoardPendingList, type BoardRowHandlers } from "./board-pending-row";
import { BoardEmptyLine, BoardStation } from "./board-station";
import { operationRow } from "./operation-board.mappers";

type WeeklyClosing = OperationBoard["stations"]["weeklyClosing"];

const draftCount = (closing: WeeklyClosing) =>
	closing.drafts.items.length + closing.drafts.overflow;

/** Paid demand with no draft yet is one closing still to open. */
export const weeklyClosingCount = (closing: WeeklyClosing) =>
	draftCount(closing) || (closing.paidItemCount > 0 ? 1 : 0);

function Stat({ value, label }: { value: string | number; label: string }) {
	return (
		<div className="rounded-2xl bg-muted px-3.5 py-3">
			<p className="font-semibold text-lg tabular-nums leading-tight">
				{value}
			</p>
			<p className="text-muted-foreground text-xs">{label}</p>
		</div>
	);
}

export function WeeklyClosingStation({
	index,
	closing,
	now,
	onCreateOperation,
	...handlers
}: BoardRowHandlers & {
	index: number;
	closing: WeeklyClosing;
	now: Date;
	onCreateOperation: () => void;
}) {
	const drafts = draftCount(closing);
	const CreateIcon = createActionPresentation.operation.icon;
	const idle =
		drafts === 0 &&
		closing.paidItemCount === 0 &&
		closing.lateDeclaredTransfers === 0;

	return (
		<BoardStation
			count={weeklyClosingCount(closing)}
			description="Agrupar los pedidos pagos de la semana en una operación."
			icon={entityIcon.operation}
			index={index}
			overflow={closing.drafts.overflow}
			title="Cierre de la semana"
			viewAllHref="/admin/operations?status=draft"
		>
			{idle ? (
				<BoardEmptyLine />
			) : (
				<>
					<div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
						<Stat
							label="Pedidos pagos sin agrupar"
							value={closing.paidOrderCount}
						/>
						<Stat
							label="Ítems pagos sin agrupar"
							value={closing.paidItemCount}
						/>
						<Stat
							label={`Rollovers que se suman · ${closing.openRollOverQuantity}`}
							value={closing.openRollOverCount}
						/>
					</div>
					<LateTransfersNotice count={closing.lateDeclaredTransfers} />
				</>
			)}
			{drafts > 0 ? (
				<BoardPendingList
					rows={closing.drafts.items.map((item) => operationRow(item, now))}
					{...handlers}
				/>
			) : closing.paidItemCount > 0 ? (
				<div className="flex flex-wrap items-center gap-3">
					<Button
						className="w-full sm:w-auto"
						onClick={onCreateOperation}
						type="button"
						variant={
							familyButtonVariant[createActionPresentation.operation.family]
						}
					>
						<CreateIcon aria-hidden data-icon="inline-start" />
						{createActionLabelMap.operation}
					</Button>
					<span className="text-muted-foreground text-xs">
						Ventana sugerida: {formatDateNumeric(closing.suggestedWindow.from)}{" "}
						– {formatDateNumeric(closing.suggestedWindow.to)}
					</span>
				</div>
			) : null}
		</BoardStation>
	);
}
