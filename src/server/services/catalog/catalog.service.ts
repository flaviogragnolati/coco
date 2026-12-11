import "server-only";

import {
	catalogCategoryListOutputSchema,
	catalogProductDetailSchema,
	catalogProductListOutputSchema,
} from "~/schemas/catalog.schemas";
import { db } from "~/server/db";
import type {
	CatalogProductDetail,
	CatalogProductListItem,
} from "~/shared/common/catalog.types";
import { selectProductImage } from "~/shared/common/commerce.helpers";
import { toCatalogCategory } from "../_base/catalog-category.mapper";
import { termsToClientTerms } from "../_base/client-terms.mapper";
import { getPublicTransferDiscountPercent } from "../payments/external/external-payment-config.service";
import {
	type CatalogProductDetailRecord,
	type CatalogProductListRecord,
	findCatalogProductDetail,
	listCatalogCategories,
	listCatalogProducts,
} from "./catalog.data";

export async function categories() {
	const records = await listCatalogCategories(db, new Date());
	return catalogCategoryListOutputSchema.parse(
		records.map(toCatalogCategory).filter(Boolean),
	);
}

/** Null when the product has no current terms: it cannot be bought now. */
export function mapListItem(
	record: CatalogProductListRecord,
): CatalogProductListItem | null {
	const terms = record.productClientTerms[0];
	if (!terms) return null;

	return {
		id: record.id,
		name: record.name,
		description: record.description,
		unit: record.unit,
		presentationContainer: record.presentationContainer,
		presentationSize: record.presentationSize,
		brand: record.brand,
		category: toCatalogCategory(record.category),
		imageUrl: selectProductImage(record, "catalog"),
		createdAt: record.createdAt,
		terms: termsToClientTerms(terms),
	};
}

function mapDetail(
	record: CatalogProductDetailRecord,
): CatalogProductDetail | null {
	const listItem = mapListItem(record);
	if (!listItem) return null;

	return {
		...listItem,
		cardImageUrl: record.cardImageUrl,
		cartImageUrl: record.cartImageUrl,
		images: record.images,
	};
}

export async function list() {
	const records = await listCatalogProducts(db, new Date());
	return catalogProductListOutputSchema.parse(
		records.map(mapListItem).filter(Boolean),
	);
}

export async function getProductDetail(id: number) {
	const record = await findCatalogProductDetail(db, id, new Date());
	if (!record) return null;

	const detail = mapDetail(record);
	return detail ? catalogProductDetailSchema.parse(detail) : null;
}

export async function getTransferDiscount() {
	return { percent: await getPublicTransferDiscountPercent(db) };
}
