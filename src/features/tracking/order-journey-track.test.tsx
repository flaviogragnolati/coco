import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";

import { userTrackingStageDefinitions } from "~/shared/common/tracking-display";
import { OrderJourneyTrack } from "./order-journey-track";

const stages = userTrackingStageDefinitions.map((stage, index) => ({
	key: stage.key,
	label: stage.label,
	description: stage.description,
	status:
		index < 4
			? ("completed" as const)
			: index === 4
				? ("current" as const)
				: ("pending" as const),
	warning: false,
}));

test("the track lists the eight stages twice: vertical for phones, horizontal from sm", () => {
	const html = renderToStaticMarkup(
		<OrderJourneyTrack
			detail="Tu pedido viaja de Buenos Aires a Ushuaia."
			stages={stages}
		/>,
	);

	expect(html.match(/<li/g)).toHaveLength(16);
	expect(html).toContain('class="flex flex-col sm:hidden"');
	expect(html).toContain('class="hidden sm:grid"');
	// Under the current stage on a phone, and below the track from sm.
	expect(
		html.match(/Tu pedido viaja de Buenos Aires a Ushuaia\./g),
	).toHaveLength(2);
	expect(html).toContain('En viaje<span class="sr-only"> (etapa actual)');
});

test("an order waiting for its payment shows every stage unmarked and no detail", () => {
	const html = renderToStaticMarkup(
		<OrderJourneyTrack
			stages={stages.map((stage) => ({ ...stage, status: "pending" as const }))}
		/>,
	);

	expect(html).not.toContain("etapa actual");
	expect(html).not.toContain("journey-detail");
});
