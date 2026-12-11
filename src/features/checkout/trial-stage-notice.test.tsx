import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";

import { TRIAL_STAGE_ON_WAITLIST } from "~/shared/common/trial-stage";
import { TrialStageNotice } from "./trial-stage-notice";

test("someone not on the list gets the way onto it", () => {
	const html = renderToStaticMarkup(
		<TrialStageNotice onJoin={() => undefined} onWaitlist={false} />,
	);

	expect(html).toContain("Anotarme");
	expect(html).not.toContain(TRIAL_STAGE_ON_WAITLIST);
});

test("someone already on the list is told so, with no button", () => {
	const html = renderToStaticMarkup(
		<TrialStageNotice onJoin={() => undefined} onWaitlist />,
	);

	expect(html).toContain(TRIAL_STAGE_ON_WAITLIST);
	expect(html).not.toContain("<button");
});
