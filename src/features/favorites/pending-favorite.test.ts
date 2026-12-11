import { expect, test } from "vitest";

import {
	loginHrefReturningTo,
	savePendingFavorite,
	takePendingFavorite,
} from "./pending-favorite";

function memoryStorage() {
	const values = new Map<string, string>();
	return {
		getItem: (key: string) => values.get(key) ?? null,
		setItem: (key: string, value: string) => void values.set(key, value),
		removeItem: (key: string) => void values.delete(key),
	};
}

test("a heart tapped without a session is taken once after signing in", () => {
	const storage = memoryStorage();
	savePendingFavorite(storage, 122);

	expect(takePendingFavorite(storage)).toBe(122);
	expect(takePendingFavorite(storage)).toBeNull();
});

test("an unreadable pending favorite is dropped", () => {
	const storage = memoryStorage();
	storage.setItem("coco:pending-favorite", "{no");

	expect(takePendingFavorite(storage)).toBeNull();
	expect(storage.getItem("coco:pending-favorite")).toBeNull();
});

test("signing in comes back to the same page", () => {
	expect(loginHrefReturningTo("/products?product=122")).toBe(
		"/login?callbackURL=%2Fproducts%3Fproduct%3D122",
	);
});
