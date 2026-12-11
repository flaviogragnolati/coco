import { z } from "zod";
import { decimalOutputSchema } from "~/schemas/_schema-helpers";
import {
	catalogClientTermsSchema,
	catalogCurrencySchema,
	catalogProductUnitSchema,
	productPresentationContainerSchema,
} from "~/schemas/catalog.schemas";

const positiveDecimalStringSchema = decimalOutputSchema.refine((value) => {
	const parsed = Number(value);
	return Number.isFinite(parsed) && parsed > 0;
}, "La cantidad debe ser mayor a cero");

export const cartStatusSchema = z.enum([
	"draft",
	"pending",
	"atCheckout",
	"submitted",
	"abandoned",
	"cancelled",
	"aborted",
]);

export const cartProductSummarySchema = z.object({
	id: z.number().int().positive(),
	name: z.string(),
	description: z.string().nullable(),
	unit: catalogProductUnitSchema,
	presentationContainer: productPresentationContainerSchema.nullable(),
	presentationSize: z.string().nullable(),
	brandName: z.string().nullable(),
	imageUrl: z.string().nullable(),
});

export const cartItemSchema = z.object({
	productClientTermsId: z.number().int().positive(),
	quantity: decimalOutputSchema,
	lineTotal: decimalOutputSchema,
	product: cartProductSummarySchema,
	terms: catalogClientTermsSchema,
});

export const cartTotalSchema = z.object({
	currency: catalogCurrencySchema,
	amount: decimalOutputSchema,
});

export const cartSnapshotSchema = z.object({
	id: z.number().int().positive().nullable(),
	code: z.string().nullable(),
	status: cartStatusSchema.nullable(),
	items: z.array(cartItemSchema),
	itemCount: z.number().int().nonnegative(),
	totals: z.array(cartTotalSchema),
});

export const cartLocalItemInputSchema = z.object({
	productClientTermsId: z.number().int().positive(),
	quantity: positiveDecimalStringSchema,
});

export const cartSyncInputSchema = z.object({
	items: z
		.array(cartLocalItemInputSchema)
		.max(200, "Demasiados productos en tu carrito")
		.default([]),
});

export const cartSetItemQuantityInputSchema = cartLocalItemInputSchema;

export const cartRemoveItemInputSchema = z.object({
	productClientTermsId: z.number().int().positive(),
});

export const cartWarningSchema = z.object({
	type: z.enum(["item_unavailable", "quantity_adjusted"]),
	productClientTermsId: z.number().int().positive(),
	message: z.string(),
});

export const cartMutationOutputSchema = z.object({
	cart: cartSnapshotSchema,
	warnings: z.array(cartWarningSchema),
});

export const cartAddComboInputSchema = z.object({
	comboId: z.number().int().positive(),
});

export const cartAddItemInputSchema = z.object({
	productId: z.number().int().positive(),
	quantity: positiveDecimalStringSchema,
});

export const cartAddedLineSchema = z.object({
	productId: z.number().int().positive(),
	name: z.string(),
	outcome: z.enum(["added", "adjusted", "unavailable"]),
	quantity: decimalOutputSchema.nullable(),
});

export const cartAddItemsOutputSchema = z.object({
	cart: cartSnapshotSchema,
	lines: z.array(cartAddedLineSchema),
});
