import "server-only";

import { TRPCError } from "@trpc/server";

import { favoriteListOutputSchema } from "~/schemas/favorites.schemas";
import { db } from "~/server/db";
import { selectProductImage } from "~/shared/common/commerce.helpers";
import type { FavoriteListItem } from "~/shared/common/favorites.types";
import { mapListItem } from "../catalog/catalog.service";
import {
	deleteFavorite,
	findFavoriteableProduct,
	listUserFavoriteProductIds,
	listUserFavorites,
	type UserFavoriteRecord,
	upsertFavorite,
} from "./favorites.data";

/**
 * A favorite reads like a catalog card while the product can be bought; out of
 * the catalog (no current terms, paused or deleted) it keeps only what the
 * page needs to show it dimmed.
 */
export function toFavoriteListItem(
	record: UserFavoriteRecord,
): FavoriteListItem {
	const { product } = record;
	const listItem =
		product.active && !product.deleted ? mapListItem(product) : null;
	if (listItem) return { available: true, product: listItem };
	return {
		available: false,
		product: {
			id: product.id,
			name: product.name,
			brand: product.brand,
			imageUrl: selectProductImage(product, "catalog"),
		},
	};
}

export async function list(userId: string) {
	const records = await listUserFavorites(db, userId, new Date());
	return favoriteListOutputSchema.parse(records.map(toFavoriteListItem));
}

export async function productIds(userId: string) {
	return listUserFavoriteProductIds(db, userId);
}

/** Saving a product twice keeps one favorite. */
export async function add(userId: string, productId: number) {
	const product = await findFavoriteableProduct(db, productId);
	if (!product) {
		throw new TRPCError({
			code: "NOT_FOUND",
			message: "Producto no encontrado",
		});
	}
	await upsertFavorite(db, userId, productId);
}

/** Removing a product that is not saved does nothing. */
export async function remove(userId: string, productId: number) {
	await deleteFavorite(db, userId, productId);
}
