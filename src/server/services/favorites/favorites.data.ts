import "server-only";

import type { db } from "~/server/db";
import { catalogProductListSelectAt } from "../catalog/catalog.data";

type FavoritesDb = typeof db;

export async function listUserFavorites(
	database: FavoritesDb,
	userId: string,
	now: Date,
) {
	return database.favorite.findMany({
		where: { userId },
		select: {
			productId: true,
			product: {
				select: {
					...catalogProductListSelectAt(now),
					active: true,
					deleted: true,
				},
			},
		},
		orderBy: [{ createdAt: "desc" }, { id: "desc" }],
	});
}

export type UserFavoriteRecord = Awaited<
	ReturnType<typeof listUserFavorites>
>[number];

export async function listUserFavoriteProductIds(
	database: FavoritesDb,
	userId: string,
) {
	const rows = await database.favorite.findMany({
		where: { userId },
		select: { productId: true },
	});
	return rows.map((row) => row.productId);
}

/** Whether a customer may save this product: it exists and is not deleted. */
export async function findFavoriteableProduct(
	database: FavoritesDb,
	productId: number,
) {
	return database.product.findFirst({
		where: { id: productId, deleted: false },
		select: { id: true },
	});
}

export async function upsertFavorite(
	database: FavoritesDb,
	userId: string,
	productId: number,
) {
	await database.favorite.upsert({
		where: { userId_productId: { userId, productId } },
		create: { userId, productId },
		update: {},
	});
}

export async function deleteFavorite(
	database: FavoritesDb,
	userId: string,
	productId: number,
) {
	await database.favorite.deleteMany({ where: { userId, productId } });
}
