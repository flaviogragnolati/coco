import { expect, test } from "vitest";

import { operationStatusSchema } from "~/schemas/admin/operation.schemas";
import { operationProgress } from "./operation.progress";

const offPath = ["failed", "cancelled"];
const states = (status: Parameters<typeof operationProgress>[0]["status"]) =>
	operationProgress({ status }).steps.map((step) => step.state);

test.each(
	operationStatusSchema.options,
)("%s has steps, and an outcome only when it left the path", (status) => {
	const progress = operationProgress({ status });

	expect(progress.steps).toHaveLength(3);
	expect(progress.outcome !== null).toBe(offPath.includes(status));
	if (progress.outcome) expect(progress.outcome.tone).toBe("destructive");
});

test("a draft is on its first step", () => {
	expect(states("draft")).toEqual(["current", "pending", "pending"]);
});

test("a completed operation finished every step", () => {
	expect(states("completed")).toEqual(["done", "done", "done"]);
});

test("a failed run stops at the execution with the rest still ahead", () => {
	expect(states("failed")).toEqual(["done", "pending", "pending"]);
	expect(operationProgress({ status: "failed" }).outcome?.label).toBe(
		"Fallida",
	);
});

test("a cancelled operation keeps its finished path beside the outcome", () => {
	expect(states("cancelled")).toEqual(["done", "done", "done"]);
	expect(operationProgress({ status: "cancelled" }).outcome?.label).toBe(
		"Cancelada",
	);
});
