import { describe, expect, it } from "vitest";

import { shouldShowWaitlistInvitation } from "./waitlist-invitation.decision";

const now = new Date("2026-12-11T15:00:00.000Z");
const daysAgo = (days: number) =>
	new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
const base = {
	trialEnabled: true,
	canConfirm: false,
	onWaitlist: false,
	joinedHere: false,
	dismissedAt: null,
	now,
	pathname: "/",
};

describe("shouldShowWaitlistInvitation", () => {
	it("shows on a first visit while the stage is on", () => {
		expect(shouldShowWaitlistInvitation(base)).toBe(true);
	});

	it("stays away for 30 days after it was closed", () => {
		expect(
			shouldShowWaitlistInvitation({ ...base, dismissedAt: daysAgo(10) }),
		).toBe(false);
		expect(
			shouldShowWaitlistInvitation({ ...base, dismissedAt: daysAgo(31) }),
		).toBe(true);
	});

	it("never shows after signing up, here or with this email", () => {
		expect(shouldShowWaitlistInvitation({ ...base, joinedHere: true })).toBe(
			false,
		);
		expect(shouldShowWaitlistInvitation({ ...base, onWaitlist: true })).toBe(
			false,
		);
	});

	it("never shows to an enabled session or an admin", () => {
		expect(shouldShowWaitlistInvitation({ ...base, canConfirm: true })).toBe(
			false,
		);
	});

	it("never shows with the stage off", () => {
		expect(shouldShowWaitlistInvitation({ ...base, trialEnabled: false })).toBe(
			false,
		);
	});

	it("waits on sign-in and on the cart", () => {
		for (const pathname of ["/login", "/cart", "/checkout/success"]) {
			expect(shouldShowWaitlistInvitation({ ...base, pathname })).toBe(false);
		}
		expect(
			shouldShowWaitlistInvitation({ ...base, pathname: "/products" }),
		).toBe(true);
	});
});
