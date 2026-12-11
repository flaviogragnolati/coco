import { expect, test } from "vitest";

import { shipmentStatusSchema } from "~/schemas/admin/shipment.schemas";

import { shipmentProgress } from "./shipment.progress";

const offPath = new Set(["delayed", "failed", "cancelled"]);
const internal = { type: "internalTransfer", deliveryMode: null } as const;
const states = (model: ReturnType<typeof shipmentProgress>) =>
	model.steps.map((step) => step.state);

test("every status has a place on the path, off-path ones as an outcome", () => {
	for (const status of shipmentStatusSchema.options) {
		const progress = shipmentProgress({ status, ...internal });

		expect(progress.steps, status).toHaveLength(5);
		expect(progress.outcome !== null, status).toBe(offPath.has(status));
	}
});

test("a shipment in transit has left and not arrived", () => {
	expect(
		states(shipmentProgress({ status: "inTransit", ...internal })),
	).toEqual(["done", "done", "done", "current", "pending"]);
});

test("a received shipment finished its path", () => {
	const progress = shipmentProgress({ status: "received", ...internal });

	expect(states(progress)).toEqual(["done", "done", "done", "done", "done"]);
	expect(progress.outcome).toBeNull();
});

test("a delay keeps the trip ahead, a failure closes it", () => {
	const delayed = shipmentProgress({ status: "delayed", ...internal });
	const failed = shipmentProgress({ status: "failed", ...internal });

	expect(states(delayed).slice(3)).toEqual(["pending", "pending"]);
	expect(delayed.outcome?.tone).toBe("warning");
	expect(states(failed).slice(3)).toEqual(["skipped", "skipped"]);
	expect(failed.outcome?.tone).toBe("destructive");
});

test("the last step names the arrival of each kind of shipment", () => {
	const lastLabel = (
		shipment: Pick<Parameters<typeof shipmentProgress>[0], "type"> & {
			deliveryMode: Parameters<typeof shipmentProgress>[0]["deliveryMode"];
		},
	) =>
		shipmentProgress({ status: "inTransit", ...shipment }).steps.at(-1)?.label;

	expect(lastLabel(internal)).toBe("Recibido");
	expect(
		lastLabel({ type: "endUserDelivery", deliveryMode: "homeDelivery" }),
	).toBe("Entregado");
	expect(
		lastLabel({ type: "endUserDelivery", deliveryMode: "pickupPoint" }),
	).toBe("En punto de retiro");
});
