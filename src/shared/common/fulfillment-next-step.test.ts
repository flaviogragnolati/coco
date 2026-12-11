import { describe, expect, it } from "vitest";

import {
	nextStepPriority,
	remedyPriority,
	splitAvailableActions,
	splitRecordActions,
} from "./fulfillment-next-step";
import {
	operationAvailableActions,
	packageAvailableActions,
	shipmentAvailableActions,
	supplierOrderAvailableActions,
} from "./fulfillment-transitions";

function supplierOrder(
	status: Parameters<typeof supplierOrderAvailableActions>[0]["status"],
	overrides: Partial<Parameters<typeof supplierOrderAvailableActions>[0]> = {},
) {
	return supplierOrderAvailableActions({
		status,
		operationCompleted: true,
		liveLineCount: 2,
		dispatchableQuantity: "10",
		...overrides,
	});
}

function shipment(
	status: Parameters<typeof shipmentAvailableActions>[0]["status"],
	type: Parameters<typeof shipmentAvailableActions>[0]["type"],
) {
	return shipmentAvailableActions({
		status,
		type,
		deliveryMode: type === "endUserDelivery" ? "pickupPoint" : null,
		packageCount: 2,
		livePackageCount: 2,
	});
}

function pkg(
	overrides: Partial<Parameters<typeof packageAvailableActions>[0]>,
) {
	return packageAvailableActions({
		status: "received",
		leg: "inbound",
		shipmentStatus: null,
		liveLineCount: 1,
		liveLineQuantity: "5",
		fractionableQuantity: "5",
		distinctCartCount: 2,
		...overrides,
	});
}

function operation(
	status: Parameters<typeof operationAvailableActions>[0]["status"],
) {
	return operationAvailableActions({
		status,
		liveSupplierOrderStatuses: [],
		lotCount: 0,
		rollOverCount: 0,
	});
}

describe("priority tables", () => {
	it("only name commands the matrices declare for that entity", () => {
		const declared = {
			operation: operation("draft"),
			supplierOrder: supplierOrder("pending"),
			shipment: shipment("pending", "internalTransfer"),
			package: pkg({}),
		};

		for (const table of [nextStepPriority, remedyPriority]) {
			for (const entity of Object.keys(declared) as Array<
				keyof typeof declared
			>) {
				const keys = declared[entity].map((entry) => entry.action as string);
				for (const key of table[entity]) expect(keys).toContain(key);
			}
		}
	});
});

describe("splitAvailableActions", () => {
	it("walks the supplier order down its normal path", () => {
		const next = (actions: ReturnType<typeof supplierOrder>) =>
			splitAvailableActions("supplierOrder", actions).nextStep?.action ?? null;

		expect(next(supplierOrder("pending"))).toBe("request");
		expect(next(supplierOrder("requested"))).toBe("confirm");
		expect(next(supplierOrder("confirmed"))).toBe("registerDispatch");
		expect(next(supplierOrder("readyForReceipt"))).toBe("registerDispatch");
		expect(
			next(supplierOrder("readyForReceipt", { dispatchableQuantity: "0" })),
		).toBeNull();
		expect(next(supplierOrder("completed"))).toBeNull();
		expect(next(supplierOrder("cancelled"))).toBeNull();
	});

	it("leaves a pending order without a next step until its operation completes", () => {
		const split = splitAvailableActions(
			"supplierOrder",
			supplierOrder("pending", { operationCompleted: false }),
		);

		expect(split.nextStep).toBeNull();
		expect(split.others).toHaveLength(5);
	});

	it("walks an internal transfer from dispatch to receive", () => {
		const next = (status: Parameters<typeof shipment>[0]) =>
			splitAvailableActions("shipment", shipment(status, "internalTransfer"))
				.nextStep?.action ?? null;

		expect(next("pending")).toBe("dispatch");
		expect(next("preparing")).toBe("dispatch");
		expect(next("readyForDispatch")).toBe("dispatch");
		expect(next("inTransit")).toBe("receive");
		expect(next("received")).toBeNull();
		expect(next("failed")).toBeNull();
		expect(next("cancelled")).toBeNull();
	});

	it("closes an end-user shipment with deliver", () => {
		const split = splitAvailableActions(
			"shipment",
			shipment("inTransit", "endUserDelivery"),
		);

		expect(split.nextStep?.action).toBe("deliver");
	});

	it("offers the remedy of a disrupted shipment, not its normal path", () => {
		const remedy = (status: Parameters<typeof shipment>[0]) =>
			splitAvailableActions("shipment", shipment(status, "endUserDelivery"), {
				remedy: true,
			}).nextStep?.action ?? null;

		expect(remedy("delayed")).toBe("recover");
		expect(remedy("failed")).toBe("retry");
		expect(remedy("inTransit")).toBeNull();
	});

	it("fractionates a received inbound package and hands over an outbound one", () => {
		const next = (overrides: Parameters<typeof pkg>[0]) =>
			splitAvailableActions("package", pkg(overrides)).nextStep?.action ?? null;

		expect(next({})).toBe("fractionate");
		expect(next({ fractionableQuantity: "0" })).toBeNull();
		expect(next({ leg: "outbound", status: "readyForShipment" })).toBe(
			"confirmDelivery",
		);
		expect(next({ leg: "outbound", status: "inTransit" })).toBe(
			"confirmDelivery",
		);
		expect(next({ leg: "outbound", status: "received" })).toBeNull();
		expect(next({ leg: "outbound", status: "cancelled" })).toBeNull();
	});

	it("remedies a disrupted package by recovering it, else by writing it off", () => {
		const remedy = (overrides: Parameters<typeof pkg>[0]) =>
			splitAvailableActions("package", pkg(overrides), { remedy: true })
				.nextStep?.action ?? null;

		expect(remedy({ leg: "outbound", status: "delayed" })).toBe("recover");
		expect(remedy({ leg: "outbound", status: "failed" })).toBe("writeOff");
	});

	it("executes a draft and reruns a failed operation", () => {
		expect(
			splitAvailableActions("operation", operation("draft")).nextStep?.action,
		).toBe("execute");
		expect(
			splitAvailableActions("operation", operation("completed")).nextStep,
		).toBeNull();
		expect(
			splitAvailableActions("operation", operation("failed"), { remedy: true })
				.nextStep?.action,
		).toBe("rerun");
	});

	it("keeps the server's order in others and drops only the next step", () => {
		const actions = shipment("inTransit", "internalTransfer");
		const split = splitAvailableActions("shipment", actions);

		expect(split.others.map((entry) => entry.action)).toEqual(
			actions
				.map((entry) => entry.action)
				.filter((action) => action !== "receive"),
		);
	});

	it("picks the remedy of a record seen alone only when its status is off the path", () => {
		const next = (status: Parameters<typeof operation>[0]) =>
			splitRecordActions("operation", {
				status,
				availableActions: operation(status),
			}).nextStep?.action ?? null;

		expect(next("draft")).toBe("execute");
		expect(next("failed")).toBe("rerun");
		// Rerunning a completed operation is reachable, but it is not its next step.
		expect(next("completed")).toBeNull();
	});
});
