import { Button } from "~/components/ui/button";
import { TRIAL_STAGE_ON_WAITLIST } from "~/shared/common/trial-stage";

/**
 * Under a confirm button the trial stage keeps disabled: the way onto the
 * list, or the word that they already are on it.
 */
export function TrialStageNotice({
	onWaitlist,
	onJoin,
}: {
	onWaitlist: boolean;
	onJoin: () => void;
}) {
	if (onWaitlist) {
		return (
			<p
				className="rounded-2xl bg-brand-soft p-3 text-brand-soft-foreground text-sm"
				data-testid="trial-stage-notice"
			>
				{TRIAL_STAGE_ON_WAITLIST}
			</p>
		);
	}
	return (
		<div className="flex flex-col gap-2" data-testid="trial-stage-notice">
			<Button onClick={onJoin} type="button" variant="outline">
				Anotarme
			</Button>
		</div>
	);
}
