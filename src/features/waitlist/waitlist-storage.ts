const SEEN_AT_KEY = "coco.waitlist.seenAt";
const JOINED_KEY = "coco.waitlist.joined";

/** Storage can be unavailable (private mode, blocked): then nothing is kept. */
function storage() {
	try {
		return typeof window === "undefined" ? null : window.localStorage;
	} catch {
		return null;
	}
}

export function readWaitlistDismissedAt(): Date | null {
	const value = storage()?.getItem(SEEN_AT_KEY);
	if (!value) return null;
	const date = new Date(value);
	return Number.isNaN(date.getTime()) ? null : date;
}

export function markWaitlistDismissed(now: Date = new Date()) {
	try {
		storage()?.setItem(SEEN_AT_KEY, now.toISOString());
	} catch {
		// A full or blocked storage only brings the invitation back.
	}
}

export function readWaitlistJoinedHere(): boolean {
	return storage()?.getItem(JOINED_KEY) === "1";
}

export function markWaitlistJoinedHere() {
	try {
		storage()?.setItem(JOINED_KEY, "1");
	} catch {
		// Same as above.
	}
}
