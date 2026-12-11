/**
 * A heart tapped without a session: the product waits in the tab's session
 * storage while the customer signs in, and is saved once they come back.
 */
const PENDING_FAVORITE_KEY = "coco:pending-favorite";

type KeyValueStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export function savePendingFavorite(
	storage: KeyValueStorage,
	productId: number,
) {
	storage.setItem(PENDING_FAVORITE_KEY, JSON.stringify({ productId }));
}

/** Reads and clears it, so a reload does not save it twice. */
export function takePendingFavorite(storage: KeyValueStorage): number | null {
	const raw = storage.getItem(PENDING_FAVORITE_KEY);
	if (raw === null) return null;
	storage.removeItem(PENDING_FAVORITE_KEY);
	try {
		const productId: unknown = JSON.parse(raw)?.productId;
		return typeof productId === "number" &&
			Number.isInteger(productId) &&
			productId > 0
			? productId
			: null;
	} catch {
		return null;
	}
}

/** The sign-in page, coming back to where the customer is. */
export function loginHrefReturningTo(pathWithSearch: string) {
	return `/login?callbackURL=${encodeURIComponent(pathWithSearch)}`;
}
