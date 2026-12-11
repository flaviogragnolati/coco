import {
	BoxesIcon,
	CalendarClockIcon,
	ClipboardCheckIcon,
	ClipboardListIcon,
	CreditCardIcon,
	FactoryIcon,
	ForkliftIcon,
	HandshakeIcon,
	HistoryIcon,
	LayoutDashboardIcon,
	type LucideIcon,
	MailIcon,
	MapPinIcon,
	MapPinnedIcon,
	PackageIcon,
	PackageSearchIcon,
	RotateCcwIcon,
	RouteIcon,
	ScaleIcon,
	ScrollTextIcon,
	ShapesIcon,
	ShoppingBagIcon,
	ShoppingBasketIcon,
	ShoppingCartIcon,
	SparklesIcon,
	StoreIcon,
	TagsIcon,
	TruckIcon,
	UsersIcon,
	UsersRoundIcon,
} from "lucide-react";

export type AdminNavItem = {
	title: string;
	href: string;
	icon: LucideIcon;
	/** A queue whose size the menu shows beside the entry. */
	counter?: "declaredTransfers";
};

export type AdminNavGroup = {
	label: string;
	items: AdminNavItem[];
};

export const adminHome: AdminNavItem = {
	title: "Inicio",
	href: "/admin",
	icon: LayoutDashboardIcon,
};

export const adminNavGroups: AdminNavGroup[] = [
	{
		label: "Operación",
		items: [
			{ title: "Carritos", href: "/admin/carts", icon: ShoppingCartIcon },
			{
				title: "Operaciones",
				href: "/admin/operations",
				icon: PackageSearchIcon,
			},
			{ title: "Lotes", href: "/admin/lots", icon: BoxesIcon },
			{
				title: "Órdenes de proveedor",
				href: "/admin/supplier-orders",
				icon: ClipboardListIcon,
			},
			{ title: "Paquetes", href: "/admin/packages", icon: PackageIcon },
			{ title: "Envíos", href: "/admin/shipments", icon: TruckIcon },
			{
				title: "Órdenes de transporte",
				href: "/admin/carrier-orders",
				icon: RouteIcon,
			},
			{ title: "Rollovers", href: "/admin/roll-overs", icon: RotateCcwIcon },
			{ title: "Tracking", href: "/admin/tracking", icon: HistoryIcon },
			{ title: "Notificaciones", href: "/admin/notifications", icon: MailIcon },
		],
	},
	{
		label: "Pagos",
		items: [
			{
				title: "Pagos",
				href: "/admin/payments",
				icon: CreditCardIcon,
				counter: "declaredTransfers",
			},
		],
	},
	{
		label: "Catálogo",
		items: [
			{ title: "Productos", href: "/admin/products", icon: ShoppingBagIcon },
			{ title: "Categorías", href: "/admin/categories", icon: ShapesIcon },
			{ title: "Marcas", href: "/admin/brands", icon: TagsIcon },
			{ title: "Proveedores", href: "/admin/suppliers", icon: FactoryIcon },
			{
				title: "Solicitudes de proveedor",
				href: "/admin/supplier-applications",
				icon: HandshakeIcon,
			},
			{
				title: "Términos de producto",
				href: "/admin/product-terms",
				icon: ScrollTextIcon,
			},
			{
				title: "Combos",
				href: "/admin/combos",
				icon: ShoppingBasketIcon,
			},
			{
				title: "Destacados",
				href: "/admin/home-offers",
				icon: SparklesIcon,
			},
			{
				title: "Cierre semanal",
				href: "/admin/weekly-closing",
				icon: CalendarClockIcon,
			},
			{
				title: "Términos y condiciones",
				href: "/admin/legal",
				icon: ScaleIcon,
			},
			{
				title: "Primera etapa",
				href: "/admin/waitlist",
				icon: UsersRoundIcon,
			},
			{
				title: "Transportistas",
				href: "/admin/carriers",
				icon: ForkliftIcon,
			},
			{ title: "Destinos", href: "/admin/destinations", icon: MapPinIcon },
			{
				title: "Puntos de retiro",
				href: "/admin/pickup-points",
				icon: StoreIcon,
			},
		],
	},
	{
		label: "Usuarios",
		items: [
			{ title: "Usuarios", href: "/admin/users", icon: UsersIcon },
			{ title: "Direcciones", href: "/admin/addresses", icon: MapPinnedIcon },
		],
	},
	{
		label: "QA",
		items: [
			{
				title: "Tickets de QA",
				href: "/admin/qa-tickets",
				icon: ClipboardCheckIcon,
			},
		],
	},
];

function matchesPath(pathname: string, href: string) {
	return pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * Resolves the nav entry that owns `pathname`, preferring the longest matching
 * href so that `/admin/carts/42` resolves to Carritos rather than to Inicio.
 */
export function findAdminNavItem(
	pathname: string,
): { group?: AdminNavGroup; item: AdminNavItem } | null {
	let match: { group?: AdminNavGroup; item: AdminNavItem } | null = null;

	const consider = (item: AdminNavItem, group?: AdminNavGroup) => {
		if (!matchesPath(pathname, item.href)) return;
		if (match && match.item.href.length >= item.href.length) return;
		match = { group, item };
	};

	consider(adminHome);
	for (const group of adminNavGroups) {
		for (const item of group.items) consider(item, group);
	}

	return match;
}
