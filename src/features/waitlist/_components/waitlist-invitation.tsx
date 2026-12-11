"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { shouldShowWaitlistInvitation } from "../waitlist-invitation.decision";
import {
	markWaitlistDismissed,
	readWaitlistDismissedAt,
	readWaitlistJoinedHere,
} from "../waitlist-storage";
import { WaitlistDialog } from "./waitlist-dialog";
import type { WaitlistPrefill } from "./waitlist-form";

/**
 * "Estamos por arrancar" (QA #134): opens by itself while the trial stage is
 * on, for someone who cannot buy yet and has not signed up. Browser memory is
 * only read after mounting, so the server render never shows it.
 */
export function WaitlistInvitation({
	trialEnabled,
	canConfirm,
	onWaitlist,
	prefill,
}: {
	trialEnabled: boolean;
	canConfirm: boolean;
	onWaitlist: boolean;
	prefill: WaitlistPrefill;
}) {
	const pathname = usePathname();
	const [open, setOpen] = useState(false);
	const [settled, setSettled] = useState(false);

	useEffect(() => {
		if (settled) return;
		setOpen(
			shouldShowWaitlistInvitation({
				trialEnabled,
				canConfirm,
				onWaitlist,
				joinedHere: readWaitlistJoinedHere(),
				dismissedAt: readWaitlistDismissedAt(),
				now: new Date(),
				pathname,
			}),
		);
	}, [canConfirm, onWaitlist, pathname, settled, trialEnabled]);

	if (!open) return null;

	return (
		<WaitlistDialog
			onDismiss={() => {
				// Joining already keeps it away for good; closing snoozes it.
				if (!readWaitlistJoinedHere()) markWaitlistDismissed();
				setSettled(true);
				setOpen(false);
			}}
			onJoined={() => setSettled(true)}
			open={open}
			prefill={prefill}
		/>
	);
}
