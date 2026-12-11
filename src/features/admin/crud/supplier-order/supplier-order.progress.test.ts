import { describe, expect, test } from "vitest";

import { supplierOrderStatusSchema } from "~/schemas/admin/supplier-order.schemas";
import { supplierOrderTransitions } from "~/shared/common/fulfillment-transitions";
import { supplierOrderProgress } from "./supplier-order.progress";

type Status = (typeof supplierOrderStatusSchema.options)[number];

const offPath = new Set(["cancelled"]);
const states = (order: Parameters<typeof supplierOrderProgress>[0]) =>
	supplierOrderProgress(order).steps.map((step) => step.state);

describe("supplierOrderProgress", () => {
	test.each(
		supplierOrderStatusSchema.options,
	)("%s yields steps, and an outcome only off the path", (status) => {
		const progress = supplierOrderProgress({ status });

		expect(progress.steps.length).toBeGreaterThan(0);
		if (offPath.has(status)) {
			expect(progress.outcome).toMatchObject({ tone: "destructive" });
			expect(states({ status })).not.toContain("current");
		} else {
			expect(progress.outcome).toBeNull();
		}
	});

	test("each move of the normal path finishes exactly one more step", () => {
		const doneCount = (status: Status) =>
			states({ status }).filter((state) => state === "done").length;

		let status: Status = "pending";
		for (;;) {
			const next: Status | undefined = [
				...supplierOrderTransitions[status],
			].find((candidate) => !offPath.has(candidate));
			if (!next) break;
			expect(doneCount(next)).toBe(doneCount(status) + 1);
			status = next;
		}
		expect(status).toBe("completed");
	});

	test("a pending order is at its first step", () => {
		expect(states({ status: "pending" })).toEqual([
			"current",
			"pending",
			"pending",
			"pending",
		]);
	});

	test("a confirmed order is waiting for its dispatch", () => {
		expect(states({ status: "confirmed" })).toEqual([
			"done",
			"done",
			"current",
			"pending",
		]);
	});

	test("a completed order has every step done", () => {
		expect(states({ status: "completed" })).toEqual([
			"done",
			"done",
			"done",
			"done",
		]);
	});

	test("a cancelled order keeps the steps its milestones prove", () => {
		expect(states({ status: "cancelled" })).toEqual([
			"skipped",
			"skipped",
			"skipped",
			"skipped",
		]);
		expect(
			states({ status: "cancelled", requestedAt: new Date("2026-01-05") }),
		).toEqual(["done", "skipped", "skipped", "skipped"]);
		expect(
			supplierOrderProgress({
				status: "cancelled",
				requestedAt: new Date("2026-01-05"),
				confirmedAt: new Date("2026-01-06"),
			}),
		).toMatchObject({
			steps: [
				{ state: "done" },
				{ state: "done" },
				{ state: "skipped" },
				{ state: "skipped" },
			],
			outcome: { label: "Cancelada" },
		});
	});
});
