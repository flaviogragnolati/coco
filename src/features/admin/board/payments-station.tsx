"use client";

import {
	entityIcon,
	entityListHref,
} from "~/features/admin/shell/entity-icons";
import type { OperationBoard } from "~/shared/common/admin-crud/operation-board.types";
import {
	BoardFold,
	BoardPendingList,
	type BoardRowHandlers,
} from "./board-pending-row";
import { BoardEmptyLine, BoardStation } from "./board-station";
import { paymentRow } from "./operation-board.mappers";

type Payments = OperationBoard["stations"]["payments"];

export const paymentsCount = (payments: Payments) =>
	payments.declared.items.length + payments.declared.overflow;

export function PaymentsStation({
	index,
	payments,
	now,
	...handlers
}: BoardRowHandlers & { index: number; payments: Payments; now: Date }) {
	const awaiting = payments.awaiting.items.length + payments.awaiting.overflow;

	return (
		<BoardStation
			count={paymentsCount(payments)}
			description="Transferencias que el cliente informó y falta verificar."
			icon={entityIcon.payment}
			index={index}
			overflow={payments.declared.overflow + payments.awaiting.overflow}
			title="Pagos"
			viewAllHref={entityListHref.payment}
		>
			{payments.declared.items.length > 0 ? (
				<BoardPendingList
					rows={payments.declared.items.map((item) => paymentRow(item, now))}
					{...handlers}
				/>
			) : (
				<BoardEmptyLine />
			)}
			<BoardFold
				label={`Esperando transferencia (${awaiting})`}
				rows={payments.awaiting.items.map((item) => paymentRow(item, now))}
				{...handlers}
			/>
		</BoardStation>
	);
}
