import { expect, test } from "vitest";

import { lotStatusSchema } from "~/schemas/admin/lot.schemas";
import { lotProgress } from "./lot.progress";

const states = (status: Parameters<typeof lotProgress>[0]["status"]) =>
	lotProgress({ status }).steps.map((step) => step.state);

test.each(
	lotStatusSchema.options,
)("%s has steps, and an outcome only when it left the path", (status) => {
	const progress = lotProgress({ status });

	expect(progress.steps).toHaveLength(6);
	expect(progress.outcome !== null).toBe(status === "cancelled");
});

test("a requested lot is past assembling and waiting on the supplier", () => {
	expect(states("requested")).toEqual([
		"done",
		"done",
		"current",
		"pending",
		"pending",
		"pending",
	]);
});

test("a completed lot finished every step", () => {
	expect(new Set(states("completed"))).toEqual(new Set(["done"]));
});

test("a cancelled lot claims no step and names its outcome", () => {
	expect(new Set(states("cancelled"))).toEqual(new Set(["skipped"]));
	expect(lotProgress({ status: "cancelled" }).outcome).toEqual({
		label: "Cancelado",
		tone: "destructive",
	});
});
