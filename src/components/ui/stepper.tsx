import { CheckIcon } from "lucide-react";
import type * as React from "react";

import { cn } from "~/lib/utils";

export type StepperStep = {
	key: string;
	label: string;
	state: "done" | "current" | "pending" | "skipped";
	hint?: string;
};

/**
 * A compact row of steps. On a narrow container it collapses to the current
 * step with "n de m", because a row of labels does not fit a phone.
 */
function Stepper({
	steps,
	size = "default",
	className,
	...props
}: Omit<React.ComponentProps<"div">, "children"> & {
	steps: StepperStep[];
	size?: "sm" | "default";
}) {
	const currentIndex = steps.findIndex((step) => step.state === "current");
	// With no current step the path is either finished or not started.
	const shownIndex =
		currentIndex >= 0
			? currentIndex
			: steps.every((step) => step.state !== "pending")
				? steps.length - 1
				: 0;
	const shown = steps[shownIndex];
	const dot = size === "sm" ? "size-4" : "size-5";

	if (!shown) return null;

	return (
		<div
			className={cn("@container w-full", className)}
			data-slot="stepper"
			{...props}
		>
			<ol className="@md:flex hidden items-start">
				{steps.map((step, index) => (
					<li
						aria-current={step.state === "current" ? "step" : undefined}
						className="flex min-w-0 flex-1 flex-col gap-1.5"
						data-state={step.state}
						key={step.key}
					>
						<div className="flex items-center">
							<span
								className={cn(
									"flex shrink-0 items-center justify-center rounded-full border-2",
									dot,
									step.state === "done" &&
										"border-primary bg-primary text-primary-foreground",
									step.state === "current" &&
										"border-primary bg-background ring-3 ring-primary/20",
									step.state === "pending" && "border-border bg-background",
									step.state === "skipped" &&
										"border-border border-dashed bg-muted",
								)}
							>
								{step.state === "done" ? (
									<CheckIcon aria-hidden className="size-3" />
								) : null}
							</span>
							{index < steps.length - 1 ? (
								<span
									aria-hidden
									className={cn(
										"mx-1 h-0.5 flex-1 rounded-full",
										step.state === "done" ? "bg-primary" : "bg-border",
									)}
								/>
							) : null}
						</div>
						<div className="pr-2">
							<p
								className={cn(
									"text-xs leading-tight",
									step.state === "current"
										? "font-semibold text-foreground"
										: "text-muted-foreground",
									step.state === "skipped" && "line-through",
								)}
							>
								{step.label}
							</p>
							{step.hint ? (
								<p className="text-[0.6875rem] text-muted-foreground leading-tight">
									{step.hint}
								</p>
							) : null}
						</div>
					</li>
				))}
			</ol>

			<div className="flex @md:hidden flex-col gap-1.5">
				<div className="flex items-baseline justify-between gap-3">
					<p className="font-semibold text-sm">{shown.label}</p>
					<p className="shrink-0 text-muted-foreground text-xs">
						Paso {shownIndex + 1} de {steps.length}
					</p>
				</div>
				<div aria-hidden className="flex gap-1">
					{steps.map((step, index) => (
						<span
							className={cn(
								"h-1 flex-1 rounded-full",
								index <= shownIndex && step.state !== "pending"
									? "bg-primary"
									: "bg-border",
							)}
							key={step.key}
						/>
					))}
				</div>
			</div>
		</div>
	);
}

export { Stepper };
