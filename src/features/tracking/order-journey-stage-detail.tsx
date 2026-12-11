"use client";

import { useWeeklyClosing } from "~/features/weekly-closing/weekly-closing-provider";
import {
	describeJourneyStage,
	type JourneyStageDetailInput,
} from "./order-journey-detail";

/** The current stage's line, with the closing the storefront provider knows. */
export function OrderJourneyStageDetail(
	props: Omit<JourneyStageDetailInput, "closing">,
) {
	const closing = useWeeklyClosing();
	return describeJourneyStage({
		...props,
		closing: closing ? { now: closing.now, schedule: closing.schedule } : null,
	});
}
