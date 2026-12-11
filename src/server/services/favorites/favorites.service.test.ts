import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("~/server/db", () => ({ db: {} }));
vi.mock("./favorites.data", () => ({
	deleteFavorite: vi.fn(),
	findFavoriteableProduct: vi.fn(),
	listUserFavoriteProductIds: vi.fn(),
	listUserFavorites: vi.fn(),
	upsertFavorite: vi.fn(),
}));

import { Prisma } from "~/prisma/client";
import {
	deleteFavorite,
	findFavoriteableProduct,
	listUserFavorites,
	upsertFavorite,
} from "./favorites.data";
import { add, list, remove } from "./favorites.service";

const terms = {
	id: 31,
	moq: new Prisma.Decimal("1"),
	moqPrice: new Prisma.Decimal("9500"),
	step: new Prisma.Decimal("1"),
	stepPrice: new Prisma.Decimal("9500"),
	max: null,
	unitPrice: new Prisma.Decimal("9500"),
	marketPrice: null,
	discountPercent: null,
	currency: "ARS" as const,
	fromDate: new Date("2026-12-01T00:00:00.000Z"),
	toDate: null,
	updatedAt: new Date("2026-12-01T00:00:00.000Z"),
};

const product = {
	id: 122,
	name: "Aceite de oliva 500 ml",
	description: null,
	unit: "piece" as const,
	presentationContainer: "botella" as const,
	presentationSize: "500 ml",
	cardImageUrl: "https://example.test/aceite.png",
	cartImageUrl: null,
	createdAt: new Date("2026-11-01T00:00:00.000Z"),
	brand: { id: 4, name: "LIV" },
	category: null,
	active: true,
	deleted: false,
	productClientTerms: [terms],
};

beforeEach(() => {
	vi.clearAllMocks();
});

describe("favorites list", () => {
	it("reads a product with current terms like a catalog card", async () => {
		vi.mocked(listUserFavorites).mockResolvedValue([
			{ productId: 122, product },
		] as never);

		const [favorite] = await list("user-1");

		expect(favorite?.available).toBe(true);
		expect(favorite?.product).toMatchObject({
			id: 122,
			brand: { name: "LIV" },
			terms: { id: 31, moq: "1" },
		});
	});

	it.each([
		["without current terms", { productClientTerms: [] }],
		["paused", { active: false }],
		["deleted", { deleted: true }],
	])("marks a product %s as unavailable", async (_label, change) => {
		vi.mocked(listUserFavorites).mockResolvedValue([
			{ productId: 122, product: { ...product, ...change } },
		] as never);

		await expect(list("user-1")).resolves.toEqual([
			{
				available: false,
				product: {
					id: 122,
					name: "Aceite de oliva 500 ml",
					brand: { id: 4, name: "LIV" },
					imageUrl: "https://example.test/aceite.png",
				},
			},
		]);
	});
});

describe("favorites add and remove", () => {
	it("adds through an upsert, so saving twice keeps one favorite", async () => {
		vi.mocked(findFavoriteableProduct).mockResolvedValue({ id: 122 });

		await add("user-1", 122);
		await add("user-1", 122);

		expect(upsertFavorite).toHaveBeenCalledTimes(2);
		expect(upsertFavorite).toHaveBeenCalledWith({}, "user-1", 122);
	});

	it("refuses a product that does not exist", async () => {
		vi.mocked(findFavoriteableProduct).mockResolvedValue(null);

		await expect(add("user-1", 999)).rejects.toMatchObject({
			code: "NOT_FOUND",
		});
		expect(upsertFavorite).not.toHaveBeenCalled();
	});

	it("removes without failing when the product was not saved", async () => {
		vi.mocked(deleteFavorite).mockResolvedValue(undefined);

		await expect(remove("user-1", 122)).resolves.toBeUndefined();
		expect(deleteFavorite).toHaveBeenCalledWith({}, "user-1", 122);
	});
});
