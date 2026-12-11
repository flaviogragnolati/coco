import { describe, expect, it } from "vitest";

import { adminNavGroups } from "./admin-nav";
import {
	type AdminEntity,
	entityDetailHref,
	entityIcon,
	entityListHref,
} from "./entity-icons";

const navItems = adminNavGroups.flatMap((group) => group.items);
const entities = Object.keys(entityIcon) as AdminEntity[];

describe("entityIcon", () => {
	it.each(entities)("is the icon of the %s entry in the sidebar", (entity) => {
		const item = navItems.find((nav) => nav.href === entityListHref[entity]);

		expect(item).toBeDefined();
		expect(item?.icon).toBe(entityIcon[entity]);
	});

	it("gives every entity an icon of its own", () => {
		expect(new Set(Object.values(entityIcon)).size).toBe(entities.length);
	});
});

describe("entityDetailHref", () => {
	it("opens the detail of a record with a deep link", () => {
		expect(entityDetailHref("shipment", 31)).toBe(
			"/admin/shipments?detailId=31",
		);
		expect(entityDetailHref("supplierOrder", 4)).toBe(
			"/admin/supplier-orders?detailId=4",
		);
	});

	it("sends a cart to its own page and detail-less entities to their list", () => {
		expect(entityDetailHref("cart", 7)).toBe("/admin/carts/7");
		expect(entityDetailHref("payment", 7)).toBe("/admin/payments");
		expect(entityDetailHref("rollOver", 7)).toBe("/admin/roll-overs");
	});
});
