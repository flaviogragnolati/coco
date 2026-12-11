import "server-only";

import type { Prisma } from "~/prisma/client";
import type { db } from "~/server/db";
import { currentTermsWhere } from "../_base/terms-validity";

type CatalogDb = typeof db;

const catalogBrandSelect = {
	id: true,
	name: true,
} satisfies Prisma.BrandSelect;

const catalogCategorySelect = {
	id: true,
	name: true,
	sortOrder: true,
	photoBackgroundColor: true,
	active: true,
	deleted: true,
} satisfies Prisma.CategorySelect;

const catalogClientTermsSelect = {
	id: true,
	moq: true,
	moqPrice: true,
	step: true,
	stepPrice: true,
	max: true,
	unitPrice: true,
	marketPrice: true,
	discountPercent: true,
	currency: true,
	fromDate: true,
	toDate: true,
	updatedAt: true,
} satisfies Prisma.ProductClientTermsSelect;

const catalogProductBaseSelect = {
	id: true,
	name: true,
	description: true,
	unit: true,
	presentationContainer: true,
	presentationSize: true,
	cardImageUrl: true,
	cartImageUrl: true,
	createdAt: true,
	brand: {
		select: catalogBrandSelect,
	},
	category: {
		select: catalogCategorySelect,
	},
} satisfies Prisma.ProductSelect;

const catalogProductListSelect = {
	...catalogProductBaseSelect,
	productClientTerms: {
		select: catalogClientTermsSelect,
	},
} satisfies Prisma.ProductSelect;

const catalogProductDetailSelect = {
	...catalogProductBaseSelect,
	images: true,
	productClientTerms: {
		select: catalogClientTermsSelect,
	},
} satisfies Prisma.ProductSelect;

export type CatalogCategoryRecord = Prisma.CategoryGetPayload<{
	select: typeof catalogCategorySelect;
}>;

export type CatalogProductListRecord = Prisma.ProductGetPayload<{
	select: typeof catalogProductListSelect;
}>;

export type CatalogProductDetailRecord = Prisma.ProductGetPayload<{
	select: typeof catalogProductDetailSelect;
}>;

function catalogProductWhere(now: Date): Prisma.ProductWhereInput {
	return {
		active: true,
		deleted: false,
		productClientTerms: {
			some: currentTermsWhere(now),
		},
	};
}

export async function listCatalogCategories(database: CatalogDb, now: Date) {
	return database.category.findMany({
		where: {
			active: true,
			deleted: false,
			products: { some: catalogProductWhere(now) },
		},
		select: catalogCategorySelect,
		orderBy: [{ sortOrder: "asc" }, { name: "asc" }, { id: "asc" }],
	});
}

/** A catalog card's fields, with only the terms current at `now`. */
export function catalogProductListSelectAt(now: Date) {
	return {
		...catalogProductListSelect,
		productClientTerms: {
			where: currentTermsWhere(now),
			select: catalogClientTermsSelect,
			orderBy: [
				{ fromDate: "desc" },
				{ updatedAt: "desc" },
				{ id: "desc" },
			] satisfies Prisma.ProductClientTermsOrderByWithRelationInput[],
			take: 1,
		},
	} satisfies Prisma.ProductSelect;
}

export async function listCatalogProducts(database: CatalogDb, now: Date) {
	return database.product.findMany({
		where: catalogProductWhere(now),
		select: catalogProductListSelectAt(now),
		orderBy: [{ name: "asc" }, { id: "asc" }],
	});
}

export async function findCatalogProductDetail(
	database: CatalogDb,
	id: number,
	now: Date,
) {
	return database.product.findFirst({
		where: {
			...catalogProductWhere(now),
			id,
		},
		select: {
			...catalogProductDetailSelect,
			productClientTerms: {
				where: currentTermsWhere(now),
				select: catalogClientTermsSelect,
				orderBy: [{ fromDate: "desc" }, { updatedAt: "desc" }, { id: "desc" }],
				take: 1,
			},
		},
	});
}
