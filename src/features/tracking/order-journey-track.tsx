import type { ReactNode } from "react";

import { cn } from "~/lib/utils";
import type { TrackingJourneyStepperStage } from "./tracking-journey-stepper";

function dotClassName(current: boolean, done: boolean) {
	return cn(
		"size-[18px] rounded-full border-[3px]",
		current
			? "border-highlight bg-highlight ring-4 ring-highlight/25"
			: done
				? "border-brand-ink bg-brand-ink dark:border-brand-soft dark:bg-brand-soft"
				: "border-border bg-card",
	);
}

function labelClassName(current: boolean, done: boolean) {
	return current
		? "font-bold text-foreground"
		: done
			? "text-foreground"
			: "text-muted-foreground";
}

function StatusText({ current, done }: { current: boolean; done: boolean }) {
	return (
		<span className="sr-only">
			{current ? " (etapa actual)" : done ? " (hecha)" : ""}
		</span>
	);
}

/**
 * The customer's eight-stage track: done stages in ink, the current one in
 * orange, the rest in grey. On a phone it is a vertical list with the detail
 * line under the current stage; from `sm` a horizontal track with the detail
 * under it. The admin keeps `TrackingJourneyStepper`.
 */
export function OrderJourneyTrack({
	stages,
	caption,
	detail,
	className,
}: {
	stages: TrackingJourneyStepperStage[];
	caption?: string | null;
	/** What is happening at the current stage, in one line. */
	detail?: ReactNode;
	className?: string;
}) {
	const lastIndex = stages.length - 1;

	return (
		<div className={cn("flex flex-col gap-3", className)}>
			<ol
				aria-label="Seguimiento del pedido"
				className="flex flex-col sm:hidden"
			>
				{stages.map((stage, index) => {
					const done = stage.status === "completed";
					const current = stage.status === "current";
					const reached = done || current;
					return (
						<li
							aria-current={current ? "step" : undefined}
							className="relative flex gap-3 pb-4 last:pb-0"
							key={stage.key}
						>
							{index < lastIndex ? (
								<span
									aria-hidden="true"
									className={cn(
										"absolute top-[18px] bottom-0 left-[7px] w-1",
										done ? "bg-brand-ink dark:bg-brand-soft" : "bg-border",
									)}
								/>
							) : null}
							<span
								aria-hidden="true"
								className={cn(
									"relative z-10 shrink-0",
									dotClassName(current, done),
								)}
							/>
							<div className="flex min-w-0 flex-col gap-0.5">
								<span
									className={cn(
										"text-sm leading-[18px]",
										labelClassName(current, done),
										!reached && "text-muted-foreground",
									)}
								>
									{stage.label}
									<StatusText current={current} done={done} />
								</span>
								{current && detail ? (
									<span className="text-muted-foreground text-sm">
										{detail}
									</span>
								) : null}
							</div>
						</li>
					);
				})}
			</ol>
			<ol
				aria-label="Seguimiento del pedido"
				className="hidden sm:grid"
				style={{
					gridTemplateColumns: `repeat(${stages.length}, minmax(0, 1fr))`,
				}}
			>
				{stages.map((stage, index) => {
					const done = stage.status === "completed";
					const current = stage.status === "current";
					const reached = done || current;

					return (
						<li
							aria-current={current ? "step" : undefined}
							className="relative flex flex-col items-center gap-2 pt-7 text-center"
							key={stage.key}
						>
							{index > 0 ? (
								<span
									aria-hidden="true"
									className={cn(
										"absolute top-[7px] right-1/2 h-1 w-full",
										reached ? "bg-brand-ink dark:bg-brand-soft" : "bg-border",
									)}
								/>
							) : null}
							<span
								aria-hidden="true"
								className={cn(
									"absolute top-0 left-1/2 z-10 -translate-x-1/2",
									dotClassName(current, done),
								)}
							/>
							<span
								className={cn(
									"text-xs leading-tight",
									labelClassName(current, done),
								)}
							>
								{stage.label}
								<StatusText current={current} done={done} />
							</span>
						</li>
					);
				})}
			</ol>
			{detail ? (
				<p className="hidden text-sm sm:block" data-testid="journey-detail">
					{detail}
				</p>
			) : null}
			{caption ? <p className="text-sm">{caption}</p> : null}
		</div>
	);
}
