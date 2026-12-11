import type { StepperStep } from "~/components/ui/stepper";
import type { Tone } from "~/components/ui/tone";

/** How a record left its normal path: shown beside the steps, never as one. */
export type ProgressOutcome = { label: string; tone: Tone };

export type RecordProgressModel = {
	steps: StepperStep[];
	outcome: ProgressOutcome | null;
};

/**
 * Where a status sits on its entity's path. `step` is the step in course, or
 * with `done` the last one finished. With an `outcome` it is the step the
 * record did not get past; the steps from there on read as `rest`.
 */
export type ProgressPosition = {
	step: number;
	done?: boolean;
	outcome?: ProgressOutcome;
	rest?: "pending" | "skipped";
};

export function recordProgress(
	labels: readonly string[],
	position: ProgressPosition,
): RecordProgressModel {
	const { step, done = false, outcome, rest = "skipped" } = position;

	return {
		steps: labels.map((label, index) => ({
			key: String(index),
			label,
			state:
				index < step || (done && index === step)
					? "done"
					: outcome
						? rest
						: index === step
							? "current"
							: "pending",
		})),
		outcome: outcome ?? null,
	};
}
