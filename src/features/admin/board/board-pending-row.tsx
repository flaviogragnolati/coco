"use client";

import { ChevronDownIcon } from "lucide-react";
import Link from "next/link";

import { Button } from "~/components/ui/button";
import {
	Collapsible,
	CollapsibleContent,
	CollapsibleTrigger,
} from "~/components/ui/collapsible";
import { Surface } from "~/components/ui/surface";
import { toneClasses } from "~/components/ui/tone";
import {
	NextStepButton,
	OtherActionsMenu,
} from "~/features/admin/crud/_components/crud-next-step";
import { StatusChip } from "~/features/admin/crud/_components/crud-status-chip";
import { EntityRef } from "~/features/admin/crud/_components/entity-ref";
import { cn } from "~/lib/utils";
import { type BoardRow, splitForCards } from "./operation-board.mappers";

export type BoardRowHandlers = {
	/** Launches the command `key` on the row's record. */
	onAction: (row: BoardRow, key: string) => void;
	/** Opens the row's record in place; absent for records with no detail. */
	onOpen?: (row: BoardRow) => void;
};

/** Whether the board can open this record's detail without leaving. */
const opensInPlace = (row: BoardRow) =>
	row.entity !== "payment" && row.entity !== "rollOver";

function RowActions({
	row,
	density,
	onAction,
	onOpen,
}: BoardRowHandlers & { row: BoardRow; density: "card" | "dense" }) {
	const size = density === "dense" ? "sm" : "default";
	const canOpen = onOpen && opensInPlace(row);

	return (
		<div
			className={cn(
				"flex items-center gap-2",
				density === "card" ? "mt-auto" : "sm:justify-end",
			)}
		>
			{row.nextStep ? (
				<NextStepButton
					action={row.nextStep}
					className={cn("flex-1", density === "dense" && "sm:flex-none")}
					onRun={() => {
						if (row.nextStep) onAction(row, row.nextStep.key);
					}}
					size={size}
				/>
			) : canOpen ? (
				<Button
					className={cn("flex-1", density === "dense" && "sm:flex-none")}
					onClick={() => onOpen(row)}
					size={size}
					type="button"
					variant="outline"
				>
					Ver detalle
				</Button>
			) : (
				<Button
					asChild
					className={cn("flex-1", density === "dense" && "sm:flex-none")}
					size={size}
					variant="outline"
				>
					<Link href={row.href}>Ver detalle</Link>
				</Button>
			)}
			<OtherActionsMenu
				actions={row.others}
				onSelect={(key) => onAction(row, key)}
				size={size}
			/>
		</div>
	);
}

function RowRef({
	row,
	onOpen,
}: {
	row: BoardRow;
	onOpen?: BoardRowHandlers["onOpen"];
}) {
	return (
		<EntityRef
			code={row.code}
			entity={row.entity}
			id={row.id}
			onOpen={onOpen && opensInPlace(row) ? () => onOpen(row) : undefined}
		/>
	);
}

function RowNote({ note }: { note: string }) {
	return (
		<p className={cn("text-[0.8125rem]", toneClasses.warning.text)}>{note}</p>
	);
}

export function BoardPendingRow({
	row,
	density,
	onAction,
	onOpen,
}: BoardRowHandlers & { row: BoardRow; density: "card" | "dense" }) {
	const facts = [...row.facts, row.waitingLabel].join(" · ");

	if (density === "card") {
		return (
			<Surface
				className="flex flex-col gap-2.5 rounded-2xl"
				padding="sm"
				variant="outline"
			>
				<div className="flex flex-col gap-1.5">
					<div className="flex items-center justify-between gap-2">
						<RowRef onOpen={onOpen} row={row} />
						{row.status ? <StatusChip config={row.status} /> : null}
					</div>
					<p className="truncate font-semibold text-sm">{row.title}</p>
					<p className="text-muted-foreground text-xs">{facts}</p>
					{row.note ? <RowNote note={row.note} /> : null}
				</div>
				<RowActions
					density="card"
					onAction={onAction}
					onOpen={onOpen}
					row={row}
				/>
			</Surface>
		);
	}

	return (
		<div className="grid gap-2 py-3 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-center sm:gap-3 sm:py-2">
			<div className="flex min-w-0 flex-col gap-1">
				<div className="flex min-w-0 flex-wrap items-center gap-x-3.5 gap-y-1">
					<RowRef onOpen={onOpen} row={row} />
					<span className="truncate font-medium text-sm">{row.title}</span>
					<span className="text-muted-foreground text-xs">{facts}</span>
				</div>
				{row.note ? <RowNote note={row.note} /> : null}
			</div>
			{row.status ? <StatusChip config={row.status} /> : <span />}
			<RowActions
				density="dense"
				onAction={onAction}
				onOpen={onOpen}
				row={row}
			/>
		</div>
	);
}

export function BoardDenseList({
	rows,
	onAction,
	onOpen,
}: BoardRowHandlers & { rows: BoardRow[] }) {
	return (
		<Surface
			className="divide-y px-3.5 py-0.5"
			padding="none"
			variant="outline"
		>
			{rows.map((row) => (
				<BoardPendingRow
					density="dense"
					key={row.key}
					onAction={onAction}
					onOpen={onOpen}
					row={row}
				/>
			))}
		</Surface>
	);
}

/** A closed-by-default group whose rows always read as a dense list. */
export function BoardFold({
	label,
	rows,
	onAction,
	onOpen,
}: BoardRowHandlers & { label: string; rows: BoardRow[] }) {
	if (rows.length === 0) return null;

	return (
		<Collapsible className="flex flex-col gap-2.5">
			<CollapsibleTrigger asChild>
				<Button
					className="group self-start text-muted-foreground"
					size="sm"
					type="button"
					variant="ghost"
				>
					<ChevronDownIcon
						aria-hidden
						className="transition-transform group-data-[state=open]:rotate-180"
						data-icon="inline-start"
					/>
					{label}
				</Button>
			</CollapsibleTrigger>
			<CollapsibleContent>
				<BoardDenseList onAction={onAction} onOpen={onOpen} rows={rows} />
			</CollapsibleContent>
		</Collapsible>
	);
}

/**
 * The first `cap` pending items as cards; whatever is left folds into a dense
 * list, so a busy station stays one screen tall.
 */
export function BoardPendingList({
	rows,
	cap = 4,
	onAction,
	onOpen,
}: BoardRowHandlers & { rows: BoardRow[]; cap?: number }) {
	const { cards, rest } = splitForCards(rows, cap);

	return (
		<div className="flex flex-col gap-3">
			<div className="grid grid-cols-[repeat(auto-fill,minmax(min(270px,100%),1fr))] gap-3">
				{cards.map((row) => (
					<BoardPendingRow
						density="card"
						key={row.key}
						onAction={onAction}
						onOpen={onOpen}
						row={row}
					/>
				))}
			</div>
			<BoardFold
				label={`Ver ${rest.length} más en lista`}
				onAction={onAction}
				onOpen={onOpen}
				rows={rest}
			/>
		</div>
	);
}
