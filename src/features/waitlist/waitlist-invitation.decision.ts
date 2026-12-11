/** How long a dismissed invitation stays away from this browser. */
export const WAITLIST_INVITATION_SNOOZE_DAYS = 30;
const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Sign-in is mid-task, and the cart and checkout carry their own "Anotarme":
 * the invitation waits on those.
 */
const EXCLUDED_SECTIONS = ["/login", "/cart", "/checkout"];

function isInSection(pathname: string, section: string) {
	return pathname === section || pathname.startsWith(`${section}/`);
}

export function shouldShowWaitlistInvitation(input: {
	trialEnabled: boolean;
	/** An enabled session or an admin: nothing to sign up for. */
	canConfirm: boolean;
	/** The session's email is already on the list. */
	onWaitlist: boolean;
	/** Signed up from this browser (`coco.waitlist.joined`). */
	joinedHere: boolean;
	/** When this browser last closed it (`coco.waitlist.seenAt`). */
	dismissedAt: Date | null;
	now: Date;
	pathname: string;
}): boolean {
	if (!input.trialEnabled || input.canConfirm) return false;
	if (input.onWaitlist || input.joinedHere) return false;
	if (EXCLUDED_SECTIONS.some((section) => isInSection(input.pathname, section)))
		return false;
	if (!input.dismissedAt) return true;
	return (
		input.now.getTime() - input.dismissedAt.getTime() >=
		WAITLIST_INVITATION_SNOOZE_DAYS * DAY_MS
	);
}
