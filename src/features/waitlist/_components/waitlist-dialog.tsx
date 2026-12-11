"use client";

import { useRef } from "react";

import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from "~/components/ui/dialog";
import {
	Sheet,
	SheetContent,
	SheetDescription,
	SheetHeader,
	SheetTitle,
} from "~/components/ui/sheet";
import { useIsMobile } from "~/hooks/use-mobile";
import {
	WAITLIST_COPY,
	WaitlistForm,
	type WaitlistPrefill,
} from "./waitlist-form";

/** A downward drag past this many pixels closes the phone sheet. */
const SWIPE_CLOSE_PX = 80;

/**
 * The sign-up window: a centered dialog from `md`, a full-width bottom sheet
 * on phones that closes with the cross or a swipe down.
 */
export function WaitlistDialog({
	open,
	onDismiss,
	prefill,
	onJoined,
}: {
	open: boolean;
	/** Closing by any means: the cross, the link, outside, a swipe. */
	onDismiss: () => void;
	prefill: WaitlistPrefill;
	onJoined?: () => void;
}) {
	const isMobile = useIsMobile();
	const swipeStart = useRef<number | null>(null);
	const onOpenChange = (next: boolean) => {
		if (!next) onDismiss();
	};
	const form = (
		<WaitlistForm onDismiss={onDismiss} onJoined={onJoined} prefill={prefill} />
	);

	if (isMobile) {
		return (
			<Sheet onOpenChange={onOpenChange} open={open}>
				<SheetContent
					className="overflow-y-auto pb-6"
					data-testid="waitlist-invitation"
					// Opening by itself must not raise the phone keyboard.
					onOpenAutoFocus={(event) => event.preventDefault()}
					onTouchEnd={(event) => {
						const start = swipeStart.current;
						swipeStart.current = null;
						const end = event.changedTouches[0]?.clientY;
						if (
							start !== null &&
							end !== undefined &&
							end - start > SWIPE_CLOSE_PX
						)
							onDismiss();
					}}
					onTouchStart={(event) => {
						// Only a drag that starts at the top, above the fields, closes.
						const touch = event.touches[0];
						const top = event.currentTarget.getBoundingClientRect().top;
						swipeStart.current =
							touch && touch.clientY - top < 96 ? touch.clientY : null;
					}}
					side="bottom"
				>
					<div
						aria-hidden="true"
						className="mx-auto mt-3 h-1.5 w-12 rounded-full bg-muted"
					/>
					<SheetHeader className="pt-2 pr-14">
						<SheetTitle className="font-semibold text-lg">
							{WAITLIST_COPY.title}
						</SheetTitle>
						<SheetDescription className="text-sm/relaxed">
							{WAITLIST_COPY.lead}
						</SheetDescription>
					</SheetHeader>
					<div className="px-6">{form}</div>
				</SheetContent>
			</Sheet>
		);
	}

	return (
		<Dialog onOpenChange={onOpenChange} open={open}>
			<DialogContent className="sm:max-w-md" data-testid="waitlist-invitation">
				<DialogHeader>
					<DialogTitle className="font-semibold text-lg">
						{WAITLIST_COPY.title}
					</DialogTitle>
					<DialogDescription className="text-sm/relaxed">
						{WAITLIST_COPY.lead}
					</DialogDescription>
				</DialogHeader>
				{form}
			</DialogContent>
		</Dialog>
	);
}
