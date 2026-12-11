import { z } from "zod";

import { decimalOutputSchema } from "~/schemas/_schema-helpers";
import { catalogCurrencySchema } from "~/schemas/catalog.schemas";
import { TRANSFER_DISCOUNT_MAX_PERCENT } from "~/shared/common/transfer-discount";
import { transferRejectionReasons } from "~/shared/common/transfer-rejection";

const emptyStringToNull = (value: unknown) => {
	if (typeof value !== "string") return value;
	const trimmed = value.trim();
	return trimmed.length > 0 ? trimmed : null;
};

const nullableTextSchema = z
	.preprocess(emptyStringToNull, z.string().nullable().optional())
	.transform((value) => value ?? null);

const jsonLikeSchema = z.unknown().nullable();

export const paymentProviderModeSchema = z.enum(["sandbox", "production"]);

export const paymentAttemptStatusSchema = z.enum([
	"pending",
	"inProcess",
	"completed",
	"failed",
	"cancelled",
	"refunded",
	"chargedBack",
]);

export const paymentProviderEventStatusSchema = z.enum([
	"received",
	"processed",
	"failed",
	"ignored",
	"rejected",
]);

export const paymentAttemptIdSchema = z
	.number()
	.int("El id debe ser un número entero")
	.positive("El id debe ser positivo");

export const paymentProviderEventIdSchema = paymentAttemptIdSchema;

export const paymentListInputSchema = z.object({
	provider: z.string().trim().optional(),
	status: paymentAttemptStatusSchema.optional(),
	eventStatus: paymentProviderEventStatusSchema.optional(),
	search: z.string().trim().optional(),
	/**
	 * Only transfers waiting for an admin: pending external attempts whose
	 * customer already reported the receipt, oldest report first.
	 */
	declaredOnly: z.boolean().optional(),
});

/** What the admin menu and the "por verificar" view need about the queue. */
export const declaredTransfersSummarySchema = z.object({
	count: z.number().int().nonnegative(),
	/** The weekly closing that last passed: reports before it are late. */
	lastClosing: z.date(),
});

export const paymentAttemptListItemSchema = z.object({
	id: paymentAttemptIdSchema,
	amount: decimalOutputSchema,
	subtotalAmount: decimalOutputSchema.nullable(),
	transferDiscountPercent: decimalOutputSchema.nullable(),
	transferDiscountAmount: decimalOutputSchema.nullable(),
	currency: catalogCurrencySchema,
	status: paymentAttemptStatusSchema,
	provider: z.string(),
	providerMode: paymentProviderModeSchema.nullable(),
	providerPreferenceId: z.string().nullable(),
	providerPaymentId: z.string().nullable(),
	providerStatus: z.string().nullable(),
	providerStatusDetail: z.string().nullable(),
	checkoutUrl: z.string().nullable(),
	sandboxCheckoutUrl: z.string().nullable(),
	expiresAt: z.date().nullable(),
	declaredReceiptReference: z.string().nullable(),
	declaredReceiptAt: z.date().nullable(),
	completedAt: z.date().nullable(),
	cancelledAt: z.date().nullable(),
	createdAt: z.date(),
	updatedAt: z.date(),
	userOrder: z.object({
		id: z.number().int().positive(),
		code: z.string(),
		cart: z.object({ id: z.number().int().positive(), code: z.string() }),
		status: z.enum([
			"pending",
			"processing",
			"completed",
			"cancelled",
			"failed",
			"refunded",
			"chargedBack",
		]),
		user: z.object({
			id: z.string(),
			name: z.string(),
			email: z.string(),
		}),
	}),
	paymentMethod: z.object({
		id: z.number().int().positive(),
		type: z.enum([
			"credit_card",
			"mercadopago",
			"bank_transfer",
			"google_pay",
			"cash",
			"other",
		]),
		label: z.string(),
		provider: z.string(),
	}),
	_count: z.object({
		paymentProviderEvents: z.number().int().nonnegative(),
	}),
});

export const paymentAttemptDetailSchema = paymentAttemptListItemSchema.extend({
	idempotencyKey: z.string(),
	externalTransactionId: z.string().nullable(),
	providerMerchantOrderId: z.string().nullable(),
	providerOrderId: z.string().nullable(),
	failureCode: z.string().nullable(),
	failureMessage: z.string().nullable(),
	declaredReceiptReference: z.string().nullable(),
	declaredReceiptAt: z.date().nullable(),
	requestSnapshot: jsonLikeSchema,
	responseSnapshot: jsonLikeSchema,
	events: z.array(
		z.object({
			id: paymentProviderEventIdSchema,
			eventType: z.string().nullable(),
			action: z.string().nullable(),
			providerResourceType: z.string().nullable(),
			providerResourceId: z.string().nullable(),
			providerRequestId: z.string().nullable(),
			signatureValid: z.boolean(),
			status: paymentProviderEventStatusSchema,
			lastError: z.string().nullable(),
			receivedAt: z.date(),
			processedAt: z.date().nullable(),
			ignoredAt: z.date().nullable(),
		}),
	),
});

export const paymentAttemptListOutputSchema = z.array(
	paymentAttemptListItemSchema,
);

export const paymentEventListItemSchema = z.object({
	id: paymentProviderEventIdSchema,
	provider: z.string(),
	providerMode: paymentProviderModeSchema.nullable(),
	eventType: z.string().nullable(),
	action: z.string().nullable(),
	providerEventId: z.string().nullable(),
	providerResourceType: z.string().nullable(),
	providerResourceId: z.string().nullable(),
	providerRequestId: z.string().nullable(),
	signatureValid: z.boolean(),
	status: paymentProviderEventStatusSchema,
	retryCount: z.number().int().nonnegative(),
	lastError: z.string().nullable(),
	receivedAt: z.date(),
	processedAt: z.date().nullable(),
	ignoredAt: z.date().nullable(),
	userTransaction: z
		.object({
			id: paymentAttemptIdSchema,
			status: paymentAttemptStatusSchema,
			userOrder: z.object({
				id: z.number().int().positive(),
				code: z.string(),
				cart: z.object({ id: z.number().int().positive(), code: z.string() }),
				user: z.object({
					id: z.string(),
					name: z.string(),
					email: z.string(),
				}),
			}),
		})
		.nullable(),
});

export const paymentEventDetailSchema = paymentEventListItemSchema.extend({
	payload: jsonLikeSchema,
	headers: jsonLikeSchema,
	query: jsonLikeSchema,
});

export const paymentEventListOutputSchema = z.array(paymentEventListItemSchema);

export const paymentStatsSchema = z.object({
	totalAttempts: z.number().int().nonnegative(),
	pendingAttempts: z.number().int().nonnegative(),
	completedAttempts: z.number().int().nonnegative(),
	failedAttempts: z.number().int().nonnegative(),
	receivedEvents: z.number().int().nonnegative(),
	failedEvents: z.number().int().nonnegative(),
});

export const mercadoPagoSettingsSchema = z.object({
	publicBaseUrl: z.string().url("Ingresá una URL base válida"),
	notificationUrl: z.string().url("Ingresá una URL de webhook válida"),
	successBackUrl: z.string().url("Ingresá una URL de éxito válida"),
	failureBackUrl: z.string().url("Ingresá una URL de fallo válida"),
	pendingBackUrl: z.string().url("Ingresá una URL de pendiente válida"),
	preferenceExpiresInMinutes: z.coerce
		.number()
		.int()
		.positive("La expiración debe ser positiva")
		.default(60),
	autoReturnApproved: z.boolean().default(true),
	binaryMode: z.boolean().default(false),
	excludedPaymentTypes: z.array(z.string().trim()).default([]),
	excludedPaymentMethods: z.array(z.string().trim()).default([]),
	statementDescriptor: nullableTextSchema,
	allowUnsignedWebhooksInDevelopment: z.boolean().default(false),
});

export const paymentProviderConfigSchema = z.object({
	id: z.number().int().positive().nullable(),
	provider: z.literal("mercadopago"),
	enabled: z.boolean(),
	mode: paymentProviderModeSchema,
	settings: mercadoPagoSettingsSchema,
	diagnostics: z.object({
		accessTokenConfigured: z.boolean(),
		webhookSecretConfigured: z.boolean(),
		appEnv: z.enum(["development", "test", "production"]),
	}),
	createdAt: z.date().nullable(),
	updatedAt: z.date().nullable(),
});

export const paymentProviderConfigUpdateInputSchema = z.object({
	enabled: z.boolean(),
	mode: paymentProviderModeSchema,
	settings: mercadoPagoSettingsSchema,
	confirmation: z.string().trim().min(1, "La confirmación es obligatoria"),
});

export const externalPaymentSettingsSchema = z.object({
	accountHolder: z.string().trim().max(120, "El titular es demasiado largo"),
	bankName: z.string().trim().max(120, "El banco es demasiado largo"),
	cbu: z.string().trim().max(64, "El CBU es demasiado largo"),
	alias: nullableTextSchema,
	taxId: nullableTextSchema,
	// The note shown under the transfer data. Older rows also carry
	// `expiresInHours`; transfers no longer expire, and the key is dropped on read.
	instructions: nullableTextSchema,
	transferDiscountPercent: z.coerce
		.number()
		.min(0, "El descuento no puede ser negativo")
		.max(
			TRANSFER_DISCOUNT_MAX_PERCENT,
			`El descuento no puede superar el ${TRANSFER_DISCOUNT_MAX_PERCENT} %`,
		)
		// 7.55 × 100 is 754.999… in floating point; 12 digits drop that noise.
		.refine(
			(value) => Number.isInteger(Number((value * 100).toPrecision(12))),
			"Usá hasta dos decimales",
		)
		.default(0),
});

export const externalPaymentInstructionsSchema =
	externalPaymentSettingsSchema.extend({
		amount: decimalOutputSchema,
		currency: catalogCurrencySchema,
		// The order number ("Pedido #226") and the reference built from it
		// ("COCO-226"); the transfer has no deadline, only the next closing.
		orderId: z.number().int().positive(),
		reference: z.string(),
	});

export const externalPaymentConfigSchema = z.object({
	id: z.number().int().positive().nullable(),
	provider: z.literal("external"),
	enabled: z.boolean(),
	settings: externalPaymentSettingsSchema,
	createdAt: z.date().nullable(),
	updatedAt: z.date().nullable(),
});

const CBU_PATTERN = /^\d{22}$/;
const ALIAS_PATTERN = /^[A-Za-z0-9.-]{6,20}$/;
const CUIT_PATTERN = /^\d{2}-?\d{8}-?\d$/;

/**
 * Saving checks the bank data a customer will copy. Reading stays lenient
 * (`externalPaymentSettingsSchema`), so a stored row with old test data never
 * breaks the checkout.
 */
export const externalPaymentConfigUpdateInputSchema = z.object({
	enabled: z.boolean(),
	settings: externalPaymentSettingsSchema.superRefine((settings, ctx) => {
		if (settings.cbu !== "" && !CBU_PATTERN.test(settings.cbu)) {
			ctx.addIssue({
				code: "custom",
				path: ["cbu"],
				message: "El CBU tiene 22 dígitos, sin espacios ni puntos",
			});
		}
		if (settings.alias !== null && !ALIAS_PATTERN.test(settings.alias)) {
			ctx.addIssue({
				code: "custom",
				path: ["alias"],
				message: "El alias tiene de 6 a 20 letras, números, puntos o guiones",
			});
		}
		if (settings.taxId !== null && !CUIT_PATTERN.test(settings.taxId)) {
			ctx.addIssue({
				code: "custom",
				path: ["taxId"],
				message: "El CUIT tiene 11 dígitos, con o sin guiones",
			});
		}
	}),
});

export const paymentAttemptActionInputSchema = z.object({
	id: paymentAttemptIdSchema,
});

export const paymentEventActionInputSchema = z.object({
	id: paymentProviderEventIdSchema,
});

export const paymentEventIgnoreInputSchema =
	paymentEventActionInputSchema.extend({
		reason: z.string().trim().min(5, "Indicá un motivo para ignorar el evento"),
	});

export const paymentAttemptSettleInputSchema =
	paymentAttemptActionInputSchema.extend({
		receiptReference: z
			.string()
			.trim()
			.min(3, "Ingresá la referencia del comprobante"),
		/**
		 * When the money reached the bank, as the admin reads it there. It becomes
		 * the payment time (`completedAt`), which places the demand in its weekly
		 * closing (ADR 0016). The server checks it is not in the future.
		 */
		transferredAt: z.coerce.date({
			error: "Ingresá la fecha y hora de la transferencia",
		}),
		note: nullableTextSchema,
	});

export const paymentAttemptRejectInputSchema = paymentAttemptActionInputSchema
	.extend({
		reason: z.enum(transferRejectionReasons, {
			error: "Elegí un motivo para rechazar el pago",
		}),
		detail: nullableTextSchema,
	})
	.superRefine((input, ctx) => {
		if (input.reason === "other" && (input.detail?.length ?? 0) < 5) {
			ctx.addIssue({
				code: "custom",
				path: ["detail"],
				message: "Contale al cliente qué pasó con la transferencia",
			});
		}
	});
