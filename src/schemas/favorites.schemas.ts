import { z } from "zod";

import {
	catalogBrandSummarySchema,
	catalogProductListItemSchema,
} from "./catalog.schemas";

export const favoriteProductInputSchema = z.object({
	productId: z.number().int().positive(),
});

export const favoriteListItemSchema = z.discriminatedUnion("available", [
	z.object({
		available: z.literal(true),
		product: catalogProductListItemSchema,
	}),
	z.object({
		available: z.literal(false),
		product: z.object({
			id: z.number().int().positive(),
			name: z.string(),
			brand: catalogBrandSummarySchema.nullable(),
			imageUrl: z.string().nullable(),
		}),
	}),
]);

export const favoriteListOutputSchema = z.array(favoriteListItemSchema);

export const favoriteProductIdsOutputSchema = z.array(
	z.number().int().positive(),
);
