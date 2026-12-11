import {
	BoxesIcon,
	ClipboardListIcon,
	CreditCardIcon,
	type LucideIcon,
	PackageIcon,
	PackageSearchIcon,
	RotateCcwIcon,
	RouteIcon,
	ShoppingCartIcon,
	TruckIcon,
} from "lucide-react";

export type AdminEntity =
	| "payment"
	| "operation"
	| "lot"
	| "supplierOrder"
	| "package"
	| "shipment"
	| "carrierOrder"
	| "rollOver"
	| "cart";

/**
 * The one icon of each entity, shared by the sidebar and by every reference to
 * a record. No other module imports an entity's icon from `lucide-react`, so
 * a record looks the same wherever it is named.
 */
export const entityIcon: Record<AdminEntity, LucideIcon> = {
	payment: CreditCardIcon,
	operation: PackageSearchIcon,
	lot: BoxesIcon,
	supplierOrder: ClipboardListIcon,
	package: PackageIcon,
	shipment: TruckIcon,
	carrierOrder: RouteIcon,
	rollOver: RotateCcwIcon,
	cart: ShoppingCartIcon,
};

export const entityLabel: Record<AdminEntity, string> = {
	payment: "Pago",
	operation: "Operación",
	lot: "Lote",
	supplierOrder: "Orden de proveedor",
	package: "Paquete",
	shipment: "Envío",
	carrierOrder: "Orden de transporte",
	rollOver: "Rollover",
	cart: "Carrito",
};

/** The screen that lists each entity; also what the sidebar links to. */
export const entityListHref: Record<AdminEntity, string> = {
	payment: "/admin/payments",
	operation: "/admin/operations",
	lot: "/admin/lots",
	supplierOrder: "/admin/supplier-orders",
	package: "/admin/packages",
	shipment: "/admin/shipments",
	carrierOrder: "/admin/carrier-orders",
	rollOver: "/admin/roll-overs",
	cart: "/admin/carts",
};

/**
 * Where a record's detail opens. A cart has a page of its own; a payment and a
 * roll over have no detail to open, so they land on their list.
 */
export function entityDetailHref(entity: AdminEntity, id: number): string {
	const list = entityListHref[entity];

	if (entity === "cart") return `${list}/${id}`;
	if (entity === "payment" || entity === "rollOver") return list;
	return `${list}?detailId=${id}`;
}
