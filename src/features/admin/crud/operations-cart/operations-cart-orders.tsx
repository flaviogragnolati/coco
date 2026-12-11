"use client";

import { ChevronDownIcon } from "lucide-react";
import type { ReactNode } from "react";

import {
	Collapsible,
	CollapsibleContent,
	CollapsibleTrigger,
} from "~/components/ui/collapsible";
import {
	DetailEmpty,
	DetailItem,
	DetailSection,
	DetailSectionTitle,
} from "~/features/admin/crud/_components/crud-detail";
import { JsonPreview } from "~/features/admin/crud/_components/crud-json-preview";
import { StatusChip } from "~/features/admin/crud/_components/crud-status-chip";
import {
	OrderNotificationChip,
	type useOrderMailSummaries,
} from "~/features/admin/notifications/order-notification-chip";
import type { OperationsCartDetail } from "~/shared/common/admin-crud/operations-cart.types";
import type { CatalogCurrency } from "~/shared/common/catalog.types";
import {
	formatCurrency,
	formatQuantity,
} from "~/shared/common/commerce.helpers";
import { formatDateTimeShort } from "~/shared/common/date.helpers";
import {
	describeOrderDelivery,
	formatOrderDelivery,
} from "~/shared/common/delivery-display";
import { formatAdminOrderLabel } from "~/shared/common/order-number";
import {
	readSnapshotProduct,
	readSnapshotQuantityUnit,
} from "~/shared/common/product-snapshot";
import {
	orderStatusConfig,
	transactionStatusConfig,
} from "./operations-cart.mappers";
import {
	isLivePayment,
	paymentMethodLabel,
	readBillingAddress,
} from "./operations-cart-order";

type CartOrder = OperationsCartDetail["userOrders"][number];
type CartPayment = CartOrder["transactions"][number];
type MailSummaries = ReturnType<typeof useOrderMailSummaries>;

function formatMoney(amount: string, currency: string) {
	return formatCurrency(amount, currency as CatalogCurrency);
}

function OrderHeader({
	order,
	mailSummaries,
}: {
	order: CartOrder;
	mailSummaries: MailSummaries;
}) {
	return (
		<div className="flex flex-wrap items-start justify-between gap-2">
			<div className="flex flex-col gap-1">
				<span className="font-medium">{formatAdminOrderLabel(order)}</span>
				<OrderNotificationChip
					orderId={order.id}
					summary={mailSummaries.get(order.id)}
				/>
				<span className="text-muted-foreground text-xs">
					Confirmado el {formatDateTimeShort(order.createdAt)}
				</span>
			</div>
			<StatusChip config={orderStatusConfig[order.status]} />
		</div>
	);
}

function PaymentRow({ payment }: { payment: CartPayment }) {
	const transfer = payment.provider === "external";
	const receipt =
		payment.externalTransactionId ?? payment.declaredReceiptReference;

	return (
		<DetailItem className="flex flex-wrap items-start justify-between gap-2">
			<div className="flex flex-col gap-1">
				<span className="font-semibold text-sm tabular-nums">
					{paymentMethodLabel(payment)} ·{" "}
					{formatMoney(payment.amount, payment.currency)}
				</span>
				{transfer ? (
					<span className="text-muted-foreground text-xs">
						Comprobante:{" "}
						{receipt ? (
							<span className="font-mono">{receipt}</span>
						) : (
							"Sin informar"
						)}
					</span>
				) : null}
				{payment.completedAt ? (
					<span className="text-muted-foreground text-xs">
						Pagado el {formatDateTimeShort(payment.completedAt)}
					</span>
				) : null}
			</div>
			<StatusChip config={transactionStatusConfig[payment.status]} />
		</DetailItem>
	);
}

function OrderProducts({ order }: { order: CartOrder }) {
	return (
		<div className="flex flex-col gap-2">
			<DetailSectionTitle>Productos</DetailSectionTitle>
			{order.items.map((item) => {
				const { unit, presentation } = readSnapshotQuantityUnit(
					item.productSnapshot,
				);
				return (
					<DetailItem
						className="flex justify-between gap-2 text-sm"
						key={item.id}
					>
						<span>{readSnapshotProduct(item.productSnapshot).name}</span>
						<span className="shrink-0 font-semibold tabular-nums">
							{formatQuantity(item.quantity, unit, presentation)}
						</span>
					</DetailItem>
				);
			})}
		</div>
	);
}

function OrderDelivery({ order }: { order: CartOrder }) {
	const delivery = describeOrderDelivery(order);

	return (
		<div className="flex flex-col gap-2">
			<DetailSectionTitle>Entrega</DetailSectionTitle>
			{delivery ? (
				<>
					<span className="text-sm">{formatOrderDelivery(delivery)}</span>
					{delivery.instructions ? (
						<span className="text-muted-foreground text-xs">
							{delivery.instructions}
						</span>
					) : null}
				</>
			) : (
				<DetailEmpty>Sin entrega elegida. Ver datos técnicos.</DetailEmpty>
			)}
		</div>
	);
}

function OrderBilling({
	order,
	customerName,
}: {
	order: CartOrder;
	customerName: string;
}) {
	const billing = readBillingAddress(order.billingAddressSnapshot);

	return (
		<div className="flex flex-col gap-2">
			<DetailSectionTitle>Facturación</DetailSectionTitle>
			{billing ? (
				<dl className="grid grid-cols-[6rem_1fr] gap-x-3 gap-y-1 text-sm">
					<dt className="text-muted-foreground">Nombre</dt>
					<dd>{customerName}</dd>
					<dt className="text-muted-foreground">Dirección</dt>
					<dd>{billing.address}</dd>
					<dt className="text-muted-foreground">Ciudad</dt>
					<dd>{billing.city}</dd>
				</dl>
			) : (
				<DetailEmpty>
					{order.billingAddressSnapshot
						? "Formato no reconocido. Ver datos técnicos."
						: "Sin datos de facturación."}
				</DetailEmpty>
			)}
		</div>
	);
}

/** The order the cart is living through, read like a customer would. */
export function CurrentOrderSection({
	order,
	customerName,
	mailSummaries,
}: {
	order: CartOrder | null;
	customerName: string;
	mailSummaries: MailSummaries;
}) {
	if (!order) {
		return (
			<DetailSection title="Pedido vigente">
				<DetailEmpty>Este carrito no tiene un pedido vigente.</DetailEmpty>
			</DetailSection>
		);
	}

	const payments = order.transactions.filter(isLivePayment);

	return (
		<DetailSection title="Pedido vigente">
			<OrderHeader mailSummaries={mailSummaries} order={order} />
			<div className="grid gap-4 lg:grid-cols-2">
				<OrderProducts order={order} />
				<div className="flex flex-col gap-2">
					<DetailSectionTitle>Pagos</DetailSectionTitle>
					{payments.length === 0 ? (
						<DetailEmpty>Sin pagos en curso</DetailEmpty>
					) : (
						payments.map((payment) => (
							<PaymentRow key={payment.id} payment={payment} />
						))
					)}
				</div>
			</div>
			<div className="grid gap-4 lg:grid-cols-2">
				<OrderDelivery order={order} />
				<OrderBilling customerName={customerName} order={order} />
			</div>
		</DetailSection>
	);
}

function FoldedSection({
	title,
	children,
}: {
	title: string;
	children: ReactNode;
}) {
	return (
		<Collapsible className="rounded-2xl border">
			<CollapsibleTrigger className="group flex w-full items-center justify-between gap-2 px-4 py-3 text-left font-medium text-sm">
				{title}
				<ChevronDownIcon
					aria-hidden="true"
					className="size-4 transition-transform group-data-[state=open]:rotate-180"
				/>
			</CollapsibleTrigger>
			<CollapsibleContent className="flex flex-col gap-3 px-4 pb-4">
				{children}
			</CollapsibleContent>
		</Collapsible>
	);
}

/**
 * Orders and payments that fell through: earlier orders of the cart and the
 * dead attempts of the current one. Folded, since nothing here is actionable.
 */
export function OrderHistorySection({
	current,
	history,
	mailSummaries,
}: {
	current: CartOrder | null;
	history: CartOrder[];
	mailSummaries: MailSummaries;
}) {
	const deadPayments =
		current?.transactions.filter((payment) => !isLivePayment(payment)) ?? [];
	const count = history.length + deadPayments.length;
	if (count === 0) return null;

	return (
		<FoldedSection title={`Historial (${count})`}>
			{deadPayments.length > 0 && current ? (
				<div className="flex flex-col gap-2">
					<DetailSectionTitle>
						Pagos caídos de {formatAdminOrderLabel(current)}
					</DetailSectionTitle>
					{deadPayments.map((payment) => (
						<PaymentRow key={payment.id} payment={payment} />
					))}
				</div>
			) : null}
			{history.map((order) => (
				<DetailSection key={order.id}>
					<OrderHeader mailSummaries={mailSummaries} order={order} />
					{order.transactions.map((payment) => (
						<PaymentRow key={payment.id} payment={payment} />
					))}
				</DetailSection>
			))}
		</FoldedSection>
	);
}

/** The raw snapshots, for when the structured view above is not enough. */
export function CartTechnicalSection({
	orders,
}: {
	orders: readonly CartOrder[];
}) {
	if (orders.length === 0) return null;

	return (
		<FoldedSection title="Datos técnicos (JSON)">
			{orders.map((order) => (
				<div className="flex flex-col gap-2" key={order.id}>
					<DetailSectionTitle>
						{formatAdminOrderLabel(order)}
					</DetailSectionTitle>
					<div className="grid gap-3 lg:grid-cols-2">
						<div className="flex flex-col gap-1">
							<span className="text-muted-foreground text-xs">Facturación</span>
							<JsonPreview value={order.billingAddressSnapshot} />
						</div>
						<div className="flex flex-col gap-1">
							<span className="text-muted-foreground text-xs">Entrega</span>
							<JsonPreview
								value={
									order.pickupPointSnapshot ?? order.shippingAddressSnapshot
								}
							/>
						</div>
					</div>
				</div>
			))}
		</FoldedSection>
	);
}
