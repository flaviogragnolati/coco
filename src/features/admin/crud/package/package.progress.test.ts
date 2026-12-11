import { describe, expect, test } from "vitest";

import {
	packageLegSchema,
	packageStatusSchema,
} from "~/schemas/admin/package.schemas";
import { packageProgress } from "./package.progress";

const offPath = new Set(["delayed", "failed", "cancelled"]);
const states = (pkg: Parameters<typeof packageProgress>[0]) =>
	packageProgress(pkg).steps.map((step) => step.state);

describe.each(packageLegSchema.options)("%s leg", (leg) => {
	test.each(packageStatusSchema.options)("%s has a position", (status) => {
		const progress = packageProgress({ status, leg });

		expect(progress.steps.length).toBeGreaterThan(0);
		expect(progress.outcome !== null).toBe(offPath.has(status));
		if (progress.outcome) {
			expect(progress.steps.some((step) => step.state === "current")).toBe(
				false,
			);
		}
	});
});

test("a delivered outbound package finished its path", () => {
	expect(states({ status: "received", leg: "outbound" })).toEqual([
		"done",
		"done",
		"done",
		"done",
	]);
});

test("an inbound package at the depot still has to be fractionated", () => {
	const received = { status: "received", leg: "inbound" } as const;

	expect(states(received)).toEqual(["done", "done", "done", "done", "current"]);
	expect(states({ ...received, fractionableQuantity: "2.5" }).at(-1)).toBe(
		"current",
	);
	expect(states({ ...received, fractionableQuantity: "0" }).at(-1)).toBe(
		"done",
	);
});

test("a delayed package keeps its remaining steps pending, a failed one skips them", () => {
	const delayed = packageProgress({ status: "delayed", leg: "outbound" });
	const failed = packageProgress({ status: "failed", leg: "outbound" });

	expect(delayed.outcome).toEqual({ label: "Demorado", tone: "warning" });
	expect(delayed.steps.map((step) => step.state)).toEqual([
		"done",
		"done",
		"pending",
		"pending",
	]);
	expect(failed.outcome?.tone).toBe("destructive");
	expect(failed.steps.map((step) => step.state)).toEqual([
		"done",
		"done",
		"skipped",
		"skipped",
	]);
});
