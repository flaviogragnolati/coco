"use client";

import type { ReactNode } from "react";

import { Badge } from "~/components/ui/badge";
import { Stepper } from "~/components/ui/stepper";
import { Surface } from "~/components/ui/surface";
import type { Tone } from "~/components/ui/tone";
import { CrudAvailableAction } from "~/features/admin/crud/_components/crud-available-action";
import { NextStepButton } from "~/features/admin/crud/_components/crud-next-step";
import { EntityRef } from "~/features/admin/crud/_components/entity-ref";
import type { PresentedAction } from "~/features/admin/crud/_lib/command-presentation";
import type { RecordProgressModel } from "~/features/admin/crud/_lib/record-progress";
import type { AdminEntity } from "~/features/admin/shell/entity-icons";

/** Opens another record in the surface that is showing this one. */
export type OpenRecord = (entity: AdminEntity, id: number) => void;

const outcomeVariant: Partial<Record<Tone, "destructive" | "warning">> = {
	destructive: "destructive",
	warning: "warning",
};

function SectionLabel({ children }: { children: ReactNode }) {
	return (
		<h3 className="font-semibold text-muted-foreground text-xs uppercase tracking-wide">
			{children}
		</h3>
	);
}

/** Where the record is on its path, and how it left it if it did. */
export function RecordProgress({
	progress,
}: {
	progress: RecordProgressModel;
}) {
	return (
		<section className="flex flex-col gap-2.5">
			<div className="flex items-center justify-between gap-3">
				<SectionLabel>Progreso</SectionLabel>
				{progress.outcome ? (
					<Badge
						dot
						variant={outcomeVariant[progress.outcome.tone] ?? "secondary"}
					>
						{progress.outcome.label}
					</Badge>
				) : null}
			</div>
			<Stepper size="sm" steps={progress.steps} />
		</section>
	);
}

/**
 * The one highlighted command of a record. A record whose step belongs to
 * another record passes it as `children` instead, typically a link there.
 */
export function RecordNextStep({
	nextStep,
	onRun,
	emptyLabel = "Este registro no tiene un paso pendiente.",
	children,
}: {
	nextStep?: PresentedAction | null;
	onRun?: () => void;
	emptyLabel?: string;
	children?: ReactNode;
}) {
	if (!nextStep && !children) {
		return (
			<section className="flex flex-col gap-1.5">
				<SectionLabel>Siguiente paso</SectionLabel>
				<p className="text-muted-foreground text-sm">{emptyLabel}</p>
			</section>
		);
	}

	return (
		<Surface
			className="flex flex-col gap-2.5"
			padding="sm"
			tone="brand"
			variant="tinted"
		>
			<SectionLabel>Siguiente paso</SectionLabel>
			{nextStep ? (
				<NextStepButton
					action={nextStep}
					className="w-full"
					onRun={() => onRun?.()}
				/>
			) : null}
			{children}
		</Surface>
	);
}

/** Every other command of the record, outlined, plus any plain links. */
export function RecordOtherActions({
	actions,
	onSelect,
	children,
}: {
	actions: PresentedAction[];
	onSelect: (key: string) => void;
	/** Links that are not commands, e.g. "Ver tracking". */
	children?: ReactNode;
}) {
	if (actions.length === 0 && !children) return null;

	// Reachable commands first; the server's order is kept within each half.
	const ordered = [
		...actions.filter((action) => action.enabled),
		...actions.filter((action) => !action.enabled),
	];

	return (
		<section className="flex flex-col gap-2">
			<SectionLabel>Otras acciones</SectionLabel>
			<div className="flex flex-wrap gap-2">
				{ordered.map((action) => (
					<CrudAvailableAction
						enabled={action.enabled}
						key={action.key}
						label={action.label}
						onClick={() => onSelect(action.key)}
						presentation={action.presentation}
						reason={action.reason}
						size="sm"
					/>
				))}
				{children}
			</div>
		</section>
	);
}

export type RelatedRef = {
	entity: AdminEntity;
	code: string;
	id?: number;
	/** A short qualifier shown after the code, e.g. a status or a quantity. */
	hint?: string;
};

export type RelatedGroup = { label: string; refs: RelatedRef[] };

/**
 * The records this one hangs from or leads to. With `onOpenRecord` a reference
 * swaps the open detail for that record; without it, it links to its screen.
 */
export function RecordRelated({
	groups,
	onOpenRecord,
}: {
	groups: RelatedGroup[];
	onOpenRecord?: OpenRecord;
}) {
	const filled = groups.filter((group) => group.refs.length > 0);
	if (filled.length === 0) return null;

	return (
		<section className="flex flex-col gap-2">
			<SectionLabel>Relacionados</SectionLabel>
			<dl className="flex flex-col gap-2">
				{filled.map((group) => (
					<div
						className="grid gap-1 sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-3"
						key={group.label}
					>
						<dt className="text-muted-foreground text-xs sm:pt-0.5">
							{group.label}
						</dt>
						<dd className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
							{group.refs.map((ref) => {
								const { id } = ref;

								return (
									<span
										className="inline-flex min-w-0 items-center gap-1.5"
										key={`${ref.entity}:${id ?? ref.code}`}
									>
										<EntityRef
											code={ref.code}
											entity={ref.entity}
											id={id}
											onOpen={
												onOpenRecord && id !== undefined
													? () => onOpenRecord(ref.entity, id)
													: undefined
											}
										/>
										{ref.hint ? (
											<span className="text-muted-foreground text-xs">
												{ref.hint}
											</span>
										) : null}
									</span>
								);
							})}
						</dd>
					</div>
				))}
			</dl>
		</section>
	);
}
