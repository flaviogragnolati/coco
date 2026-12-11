import { expect, test } from "vitest";

import type { PackagePending } from "~/shared/common/admin-crud/operation-board.types";
import type { PackageListItem } from "~/shared/common/admin-crud/package.types";
import {
	deliveryGroups,
	formatWaiting,
	packageRow,
	splitForCards,
} from "./operation-board.mappers";

const now = new Date("2026-12-11T15:00:00Z");

function pending(
	id: number,
	order: PackageListItem["order"],
	nextStep: PackagePending["nextStep"] = null,
): PackagePending {
	return {
		record: {
			id,
			name: `PAQ-${id}`,
			status: "readyForShipment",
			leg: "outbound",
			shipment: null,
			packageLineCount: 2,
			order,
			orderCount: order ? 1 : 0,
		} as PackageListItem,
		nextStep,
		others: [{ action: "split", enabled: false, reason: "Una sola línea" }],
		waitingSince: new Date("2026-12-11T12:00:00Z"),
	};
}

const centro = (orderId: number) => ({
	orderId,
	orderCode: `ORD-${orderId}`,
	customerName: `Cliente ${orderId}`,
	deliveryPreference: "pickupPoint" as const,
	pickupPointId: 3,
	pickupPointName: "Centro",
});

test("delivery groups carry what building their shipment starts from", () => {
	const groups = deliveryGroups(
		[
			...[1, 2, 3, 4, 5].map((id) => pending(id, centro(id + 10))),
			pending(6, {
				...centro(20),
				deliveryPreference: "homeDelivery",
				pickupPointId: null,
				pickupPointName: null,
			}),
			pending(7, { ...centro(21), deliveryPreference: null }),
		],
		now,
	);

	expect(
		groups.map((group) => [
			group.label,
			group.rows.map((row) => row.id),
			group.initial,
			group.blockedReason,
		]),
	).toEqual([
		[
			"Punto de retiro · Centro",
			[1, 2, 3, 4, 5],
			{
				deliveryMode: "pickupPoint",
				pickupPointId: 3,
				packageIds: [1, 2, 3, 4, 5],
			},
			null,
		],
		[
			"A domicilio · Cliente 20 · ORD-20",
			[6],
			{ deliveryMode: "homeDelivery", pickupPointId: null, packageIds: [6] },
			null,
		],
		["Sin elección", [7], null, "El pedido todavía no eligió cómo recibirlo."],
	]);
});

test("a group cut by the cap offers no shipment to build", () => {
	const [group] = deliveryGroups([pending(1, centro(11))], now, {
		truncated: true,
	});

	expect(group?.initial).toBeNull();
	expect(group?.blockedReason).toMatch(/Envíos/);
});

test("a row takes its labels and families from the entity's own maps", () => {
	const row = packageRow(
		pending(1, centro(11), { action: "confirmDelivery", enabled: true }),
		now,
	);

	expect(row).toMatchObject({
		entity: "package",
		code: "PAQ-1",
		title: "Cliente 11 · ORD-11",
		facts: ["2 líneas"],
		waitingLabel: "hace 3 h",
		href: "/admin/packages?detailId=1",
		target: { entity: "package", id: 1 },
	});
	expect(row.nextStep).toMatchObject({
		key: "confirmDelivery",
		label: "Confirmar entrega",
		enabled: true,
	});
	expect(row.nextStep?.presentation.family).toBe("advance");
	expect(row.others).toMatchObject([
		{ key: "split", enabled: false, reason: "Una sola línea" },
	]);
});

test("splitForCards keeps four cards and folds the rest", () => {
	expect(splitForCards([1, 2, 3, 4])).toEqual({
		cards: [1, 2, 3, 4],
		rest: [],
	});
	expect(splitForCards([1, 2, 3, 4, 5])).toEqual({
		cards: [1, 2, 3, 4],
		rest: [5],
	});
	expect(splitForCards([])).toEqual({ cards: [], rest: [] });
});

test("formatWaiting reads in the coarsest unit that fits", () => {
	const ago = (minutes: number) => new Date(now.getTime() - minutes * 60_000);

	expect(formatWaiting(ago(0), now)).toBe("recién");
	expect(formatWaiting(ago(59), now)).toBe("hace 59 min");
	expect(formatWaiting(ago(60), now)).toBe("hace 1 h");
	expect(formatWaiting(ago(24 * 60), now)).toBe("hace 1 día");
	expect(formatWaiting(ago(72 * 60), now)).toBe("hace 3 días");
});
