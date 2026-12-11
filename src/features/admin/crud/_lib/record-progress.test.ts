import { expect, test } from "vitest";

import { recordProgress } from "./record-progress";

const labels = ["Pedida", "Confirmada", "Despachada"];
const states = (position: Parameters<typeof recordProgress>[1]) =>
	recordProgress(labels, position).steps.map((step) => step.state);

test("a step in course splits the path into done, current and pending", () => {
	expect(states({ step: 1 })).toEqual(["done", "current", "pending"]);
});

test("a finished path has every step done", () => {
	expect(states({ step: 2, done: true })).toEqual(["done", "done", "done"]);
});

test("an outcome stops the path where it left it", () => {
	const outcome = { label: "Cancelada", tone: "destructive" as const };

	expect(states({ step: 1, outcome })).toEqual(["done", "skipped", "skipped"]);
	expect(states({ step: 1, outcome, rest: "pending" })).toEqual([
		"done",
		"pending",
		"pending",
	]);
	expect(recordProgress(labels, { step: 1, outcome }).outcome).toBe(outcome);
});
