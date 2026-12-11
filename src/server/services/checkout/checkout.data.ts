import "server-only";

import { Prisma } from "~/prisma/client";
import type { db as prismaDb } from "~/server/db";
import type {
	CheckoutAddressCreateInput,
	CheckoutAddressUpdateInput,
} from "~/shared/common/checkout.types";
import type { TransferDiscountBreakdown } from "~/shared/common/transfer-discount";
import { toPrismaInputJson } from "../admin/_base/prisma-json";
import { activePickupPointWhere } from "../admin/pickup-point.data";
import { cartProductClientTermsSelect } from "../cart/cart.data";
import type { OrderDeliveryColumns } from "./checkout-delivery";

export type CheckoutDbClient = typeof prismaDb | Prisma.TransactionClient;

const checkoutCartItemSelect = {
	id: true,
	code: true,
	quantity: true,
	productSnapshot: true,
	productClientTermsId: true,
	productClientTerms: {
		select: cartProductClientTermsSelect,
	},
} satisfies Prisma.CartItemSelect;

export const checkoutCartSelect = {
	id: true,
	code: true,
	status: true,
	deleted: true,
	userId: true,
	cartItems: {
		where: { deleted: false, status: "inCart" },
		orderBy: [{ createdAt: "asc" }, { id: "asc" }],
		select: checkoutCartItemSelect,
	},
} satisfies Prisma.CartSelect;

export const checkoutAddressSelect = {
	id: true,
	type: true,
	line1: true,
	line2: true,
	city: true,
	state: true,
	postalCode: true,
	country: true,
	active: true,
} satisfies Prisma.AddressSelect;

export const checkoutPickupPointSelect = {
	id: true,
	name: true,
	line1: true,
	line2: true,
	city: true,
	state: true,
	postalCode: true,
	country: true,
	googleMapsUrl: true,
	hours: true,
	instructions: true,
} satisfies Prisma.PickupPointSelect;

export const checkoutPaymentMethodSelect = {
	id: true,
	type: true,
	label: true,
	details: true,
	provider: true,
	externalPaymentMethodId: true,
	active: true,
} satisfies Prisma.PaymentMethodSelect;

const orderTransactionSelect = {
	id: true,
	amount: true,
	subtotalAmount: true,
	transferDiscountPercent: true,
	transferDiscountAmount: true,
	currency: true,
	status: true,
	completedAt: true,
	provider: true,
	providerMode: true,
	externalTransactionId: true,
	providerPreferenceId: true,
	providerPaymentId: true,
	providerStatus: true,
	providerStatusDetail: true,
	declaredReceiptReference: true,
	declaredReceiptAt: true,
	failureCode: true,
	failureMessage: true,
	checkoutUrl: true,
	sandboxCheckoutUrl: true,
	expiresAt: true,
	createdAt: true,
	paymentMethod: {
		select: checkoutPaymentMethodSelect,
	},
} satisfies Prisma.UserTransactionSelect;

const orderDetailSelect = {
	id: true,
	code: true,
	userId: true,
	status: true,
	billingAddressSnapshot: true,
	shippingAddressSnapshot: true,
	deliveryPreference: true,
	pickupPointId: true,
	pickupPointSnapshot: true,
	termsSnapshot: true,
	acceptedTermsAt: true,
	createdAt: true,
	updatedAt: true,
	cart: {
		select: {
			code: true,
		},
	},
	user: {
		select: {
			email: true,
		},
	},
	items: {
		orderBy: [{ createdAt: "asc" }, { id: "asc" }],
		select: {
			id: true,
			sourceCartItemId: true,
			quantity: true,
			productSnapshot: true,
			priceSnapshot: true,
			createdAt: true,
		},
	},
	transactions: {
		orderBy: [{ createdAt: "desc" }, { id: "desc" }],
		select: orderTransactionSelect,
	},
} satisfies Prisma.UserOrderSelect;

const orderListSelect = {
	id: true,
	code: true,
	status: true,
	createdAt: true,
	updatedAt: true,
	_count: {
		select: {
			items: true,
		},
	},
	items: {
		orderBy: [{ createdAt: "asc" }, { id: "asc" }],
		select: {
			productSnapshot: true,
		},
	},
	transactions: {
		orderBy: [{ createdAt: "desc" }, { id: "desc" }],
		select: {
			id: true,
			amount: true,
			currency: true,
			status: true,
			declaredReceiptReference: true,
		},
	},
} satisfies Prisma.UserOrderSelect;

export type CheckoutCartRecord = Prisma.CartGetPayload<{
	select: typeof checkoutCartSelect;
}>;

export type CheckoutAddressRecord = Prisma.AddressGetPayload<{
	select: typeof checkoutAddressSelect;
}>;

export type CheckoutPaymentMethodRecord = Prisma.PaymentMethodGetPayload<{
	select: typeof checkoutPaymentMethodSelect;
}>;

export type OrderDetailRecord = Prisma.UserOrderGetPayload<{
	select: typeof orderDetailSelect;
}>;

export type OrderListRecord = Prisma.UserOrderGetPayload<{
	select: typeof orderListSelect;
}>;

export async function findCheckoutCartByUserId(
	db: CheckoutDbClient,
	userId: string,
) {
	return db.cart.findFirst({
		where: {
			deleted: false,
			status: { in: ["draft", "pending", "atCheckout"] },
			userId,
		},
		select: checkoutCartSelect,
		orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
	});
}

export async function updateCartStatus(
	db: CheckoutDbClient,
	id: number,
	status: CheckoutCartRecord["status"],
) {
	return db.cart.update({
		where: { id },
		data: { status },
		select: checkoutCartSelect,
	});
}

export async function listCheckoutAddresses(
	db: CheckoutDbClient,
	userId: string,
) {
	return db.address.findMany({
		where: {
			userId,
			active: true,
			deleted: false,
			type: { in: ["all", "shipping"] },
		},
		select: checkoutAddressSelect,
		orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
	});
}

export async function findCheckoutAddressById(
	db: CheckoutDbClient,
	userId: string,
	id: number,
) {
	return db.address.findFirst({
		where: {
			id,
			userId,
			active: true,
			deleted: false,
			type: { in: ["all", "shipping"] },
		},
		select: checkoutAddressSelect,
	});
}

export async function listCheckoutPickupPoints(db: CheckoutDbClient) {
	return db.pickupPoint.findMany({
		where: activePickupPointWhere,
		select: checkoutPickupPointSelect,
		orderBy: [{ name: "asc" }, { id: "asc" }],
	});
}

export async function findCheckoutPickupPointById(
	db: CheckoutDbClient,
	id: number,
) {
	return db.pickupPoint.findFirst({
		where: { id, ...activePickupPointWhere },
		select: checkoutPickupPointSelect,
	});
}

/**
 * JSON columns cleared with `Prisma.DbNull`: a JSON `null` would satisfy no
 * `IS NULL` branch of the `user_order` delivery CHECK.
 */
export function deliveryColumnsData(delivery: OrderDeliveryColumns) {
	return {
		deliveryPreference: delivery.deliveryPreference,
		pickupPointId: delivery.pickupPointId,
		pickupPointSnapshot:
			delivery.pickupPointSnapshot === null
				? Prisma.DbNull
				: toPrismaInputJson(delivery.pickupPointSnapshot),
		shippingAddressSnapshot:
			delivery.shippingAddressSnapshot === null
				? Prisma.DbNull
				: toPrismaInputJson(delivery.shippingAddressSnapshot),
		// Billing is not captured; it mirrors the shipping address as before.
		billingAddressSnapshot:
			delivery.shippingAddressSnapshot === null
				? Prisma.DbNull
				: toPrismaInputJson(delivery.shippingAddressSnapshot),
	};
}

/** Refreshes a live order's delivery when the customer confirms again before paying. */
export async function updateOrderDelivery(
	db: CheckoutDbClient,
	id: number,
	delivery: OrderDeliveryColumns,
) {
	return db.userOrder.update({
		where: { id },
		data: deliveryColumnsData(delivery),
		select: orderDetailSelect,
	});
}

export async function createCheckoutAddress(
	db: CheckoutDbClient,
	userId: string,
	input: CheckoutAddressCreateInput,
) {
	return db.address.create({
		data: {
			userId,
			type: input.type,
			line1: input.line1,
			line2: input.line2,
			city: input.city,
			state: input.state,
			postalCode: input.postalCode,
			country: input.country,
			active: true,
			deleted: false,
		},
		select: checkoutAddressSelect,
	});
}

export async function updateCheckoutAddress(
	db: CheckoutDbClient,
	input: CheckoutAddressUpdateInput,
) {
	return db.address.update({
		where: { id: input.id },
		data: {
			type: input.type,
			line1: input.line1,
			line2: input.line2,
			city: input.city,
			state: input.state,
			postalCode: input.postalCode,
			country: input.country,
			active: true,
		},
		select: checkoutAddressSelect,
	});
}

export async function findCheckoutPaymentMethodById(
	db: CheckoutDbClient,
	userId: string,
	id: number,
) {
	return db.paymentMethod.findFirst({
		where: {
			id,
			userId,
			active: true,
			deleted: false,
		},
		select: checkoutPaymentMethodSelect,
	});
}

export async function findTransactionByIdempotencyKey(
	db: CheckoutDbClient,
	idempotencyKey: string,
) {
	return db.userTransaction.findUnique({
		where: { idempotencyKey },
		select: {
			...orderTransactionSelect,
			userOrder: {
				select: orderDetailSelect,
			},
		},
	});
}

/**
 * The single live order a cart may have. `cancelled` and `failed` orders are
 * dead ends, so a cart carrying only those is free to produce a new one — the
 * same predicate the `user_order_cart_live_unique` partial index enforces.
 */
export async function findLiveOrderByCartId(
	db: CheckoutDbClient,
	cartId: number,
) {
	return db.userOrder.findFirst({
		where: {
			cartId,
			status: { notIn: ["cancelled", "failed"] },
		},
		select: orderDetailSelect,
		orderBy: [{ createdAt: "desc" }, { id: "desc" }],
	});
}

export async function createUserOrder(
	db: CheckoutDbClient,
	input: {
		code: string;
		userId: string;
		cartId: number;
		delivery: OrderDeliveryColumns;
		termsSnapshot: unknown;
		/** The legal version accepted (ADR 0009). */
		termsDocumentId: number | null;
		acceptedTermsAt: Date;
		items: Array<{
			sourceCartItemId: number;
			quantity: string;
			productSnapshot: unknown;
			priceSnapshot: unknown;
		}>;
	},
) {
	return db.userOrder.create({
		data: {
			code: input.code,
			status: "pending",
			userId: input.userId,
			cartId: input.cartId,
			...deliveryColumnsData(input.delivery),
			termsSnapshot: toPrismaInputJson(input.termsSnapshot),
			termsDocumentId: input.termsDocumentId,
			acceptedTermsAt: input.acceptedTermsAt,
			items: {
				create: input.items.map((item) => ({
					sourceCartItemId: item.sourceCartItemId,
					quantity: item.quantity,
					productSnapshot: toPrismaInputJson(item.productSnapshot),
					priceSnapshot: toPrismaInputJson(item.priceSnapshot),
				})),
			},
		},
		select: orderDetailSelect,
	});
}

export async function createPendingTransaction(
	db: CheckoutDbClient,
	input: {
		amount: string;
		currency: string;
		idempotencyKey: string;
		paymentMethodId: number;
		userOrderId: number;
		requestSnapshot: unknown;
		provider?: string;
		providerMode?: "sandbox" | "production" | null;
		expiresAt?: Date;
		transferDiscount?: TransferDiscountBreakdown | null;
	},
) {
	const discount = input.transferDiscount;

	return db.userTransaction.create({
		data: {
			amount: input.amount,
			...(discount
				? {
						subtotalAmount: discount.subtotal,
						transferDiscountPercent: discount.percent,
						transferDiscountAmount: discount.discount,
					}
				: {}),
			currency: input.currency as never,
			status: "pending",
			provider: input.provider ?? "mock",
			providerStatus:
				input.provider === "external" ? "awaiting_transfer" : undefined,
			providerMode: input.providerMode,
			expiresAt: input.expiresAt,
			idempotencyKey: input.idempotencyKey,
			paymentMethodId: input.paymentMethodId,
			userOrderId: input.userOrderId,
			requestSnapshot: toPrismaInputJson(input.requestSnapshot),
		},
		select: orderTransactionSelect,
	});
}

export async function updateTransactionWithMercadoPagoPreference(
	db: CheckoutDbClient,
	input: {
		id: number;
		providerMode: "sandbox" | "production";
		onlyIfPending?: boolean;
		providerPreferenceId: string;
		checkoutUrl: string | null;
		sandboxCheckoutUrl: string | null;
		expiresAt: Date;
		externalReference: string;
		requestSnapshot?: unknown;
		responseSnapshot: unknown;
	},
) {
	const data = {
		provider: "mercadopago",
		providerMode: input.providerMode,
		providerPreferenceId: input.providerPreferenceId,
		checkoutUrl: input.checkoutUrl,
		sandboxCheckoutUrl: input.sandboxCheckoutUrl,
		expiresAt: input.expiresAt,
		externalTransactionId: input.externalReference,
		providerStatus: "preference_created",
		...(input.requestSnapshot === undefined
			? {}
			: { requestSnapshot: toPrismaInputJson(input.requestSnapshot) }),
		responseSnapshot: toPrismaInputJson(input.responseSnapshot),
	};
	if (input.onlyIfPending) {
		await db.userTransaction.updateMany({
			where: {
				id: input.id,
				provider: "mercadopago",
				status: "pending",
				providerPaymentId: null,
			},
			data,
		});
		return db.userTransaction.findUniqueOrThrow({
			where: { id: input.id },
			select: orderTransactionSelect,
		});
	}
	return db.userTransaction.update({
		where: { id: input.id },
		data,
		select: orderTransactionSelect,
	});
}

export async function findOrCreateMercadoPagoPaymentMethod(
	db: CheckoutDbClient,
	userId: string,
) {
	const existing = await db.paymentMethod.findFirst({
		where: {
			userId,
			type: "mercadopago",
			provider: "mercadopago",
			active: true,
			deleted: false,
		},
		select: checkoutPaymentMethodSelect,
		orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
	});

	if (existing) return existing;

	return db.paymentMethod.create({
		data: {
			userId,
			type: "mercadopago",
			label: "Mercado Pago",
			details: "Tarjeta, dinero en cuenta o efectivo",
			provider: "mercadopago",
			externalPaymentMethodId: "mercadopago_checkout_pro",
			active: true,
			deleted: false,
			metadata: toPrismaInputJson({
				source: "checkout",
				checkout: "pro",
			}),
		},
		select: checkoutPaymentMethodSelect,
	});
}

export async function findMercadoPagoPaymentMethod(
	db: CheckoutDbClient,
	userId: string,
) {
	return db.paymentMethod.findFirst({
		where: {
			userId,
			type: "mercadopago",
			provider: "mercadopago",
			active: true,
			deleted: false,
		},
		select: checkoutPaymentMethodSelect,
		orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
	});
}

export async function findOrCreateExternalPaymentMethod(
	db: CheckoutDbClient,
	userId: string,
) {
	const existing = await findExternalPaymentMethod(db, userId);

	if (existing) return existing;

	return db.paymentMethod.create({
		data: {
			userId,
			type: "bank_transfer",
			label: "Pago externo",
			details: "Transferencia bancaria",
			provider: "external",
			externalPaymentMethodId: "external_bank_transfer",
			active: true,
			deleted: false,
			metadata: toPrismaInputJson({
				source: "checkout",
				checkout: "external",
			}),
		},
		select: checkoutPaymentMethodSelect,
	});
}

export async function findExternalPaymentMethod(
	db: CheckoutDbClient,
	userId: string,
) {
	return db.paymentMethod.findFirst({
		where: {
			userId,
			type: "bank_transfer",
			provider: "external",
			active: true,
			deleted: false,
		},
		select: checkoutPaymentMethodSelect,
		orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
	});
}

/** Records what the user says they transferred. It never settles the attempt: only an admin does. */
export async function declareTransactionReceipt(
	db: CheckoutDbClient,
	input: {
		id: number;
		reference: string;
	},
) {
	return db.userTransaction.update({
		where: { id: input.id },
		data: {
			declaredReceiptReference: input.reference,
			declaredReceiptAt: new Date(),
			providerStatus: "receipt_declared",
		},
		select: orderTransactionSelect,
	});
}

export async function settleExternalTransaction(
	db: CheckoutDbClient,
	input: {
		id: number;
		receiptReference: string;
		/** The bank's time, not the click's (ADR 0016). */
		transferredAt: Date;
		responseSnapshot: unknown;
	},
) {
	return db.userTransaction.update({
		where: { id: input.id },
		data: {
			status: "completed",
			completedAt: input.transferredAt,
			externalTransactionId: input.receiptReference,
			providerStatus: "settled_manually",
			responseSnapshot: toPrismaInputJson(input.responseSnapshot),
		},
		select: orderTransactionSelect,
	});
}

export async function rejectExternalTransaction(
	db: CheckoutDbClient,
	input: {
		id: number;
		/** Shown to the customer as is. */
		customerMessage: string;
	},
) {
	return db.userTransaction.update({
		where: { id: input.id },
		data: {
			status: "failed",
			failureCode: "external_rejected",
			failureMessage: input.customerMessage,
		},
		select: orderTransactionSelect,
	});
}

export async function cancelTransaction(db: CheckoutDbClient, id: number) {
	return db.userTransaction.update({
		where: { id },
		data: { status: "cancelled", cancelledAt: new Date() },
		select: orderTransactionSelect,
	});
}

const abandonableAttemptWhere = {
	status: "pending",
	providerPaymentId: null,
	declaredReceiptReference: null,
} satisfies Prisma.UserTransactionWhereInput;

/**
 * Cancels an attempt only while it is pending without a provider payment or declared receipt.
 * False when it no longer is.
 */
export async function cancelAbandonableAttempt(
	db: CheckoutDbClient,
	id: number,
) {
	const { count } = await db.userTransaction.updateMany({
		where: { id, ...abandonableAttemptWhere },
		data: { status: "cancelled", cancelledAt: new Date() },
	});

	return count === 1;
}

/**
 * Cancels the order's other pending attempts that have no payment or declared receipt and
 * returns their ids. One with a declared receipt is left for an admin to
 * settle or reject.
 */
export async function cancelOtherPendingAttempts(
	db: CheckoutDbClient,
	input: { userOrderId: number; keepTransactionId: number },
) {
	const where = {
		userOrderId: input.userOrderId,
		id: { not: input.keepTransactionId },
		...abandonableAttemptWhere,
	} satisfies Prisma.UserTransactionWhereInput;
	const attempts = await db.userTransaction.findMany({
		where,
		select: { id: true },
	});
	if (attempts.length === 0) return [];

	const ids = attempts.map((attempt) => attempt.id);
	await db.userTransaction.updateMany({
		where: { ...where, id: { in: ids } },
		data: { status: "cancelled", cancelledAt: new Date() },
	});

	return ids;
}

export async function updateOrderStatus(
	db: CheckoutDbClient,
	id: number,
	status: "pending" | "processing" | "failed" | "cancelled",
) {
	return db.userOrder.update({
		where: { id },
		data: { status },
		select: orderDetailSelect,
	});
}

export async function listOrdersByUserId(db: CheckoutDbClient, userId: string) {
	return db.userOrder.findMany({
		where: { userId },
		select: orderListSelect,
		orderBy: [{ createdAt: "desc" }, { id: "desc" }],
	});
}

/** The order an attempt belongs to, only when that order is the user's. */
export async function findOrderIdByTransactionId(
	db: CheckoutDbClient,
	userId: string,
	transactionId: number,
) {
	const order = await db.userOrder.findFirst({
		where: { userId, transactions: { some: { id: transactionId } } },
		select: { id: true },
	});
	return order?.id ?? null;
}

export async function findOrderByUserId(
	db: CheckoutDbClient,
	userId: string,
	id: number,
) {
	return db.userOrder.findFirst({
		where: { id, userId },
		select: orderDetailSelect,
	});
}
