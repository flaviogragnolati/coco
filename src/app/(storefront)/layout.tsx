import { AnnouncementBar } from "~/components/announcement-bar";
import { AppNavbar } from "~/components/app-navbar";
import { CartSheet } from "~/features/cart/_components/cart-sheet";
import { FavoritesProvider } from "~/features/favorites/favorites-provider";
import { TutorialInvitation } from "~/features/tutorial/_components/tutorial-invitation";
import { isTutorialInvitationEligible } from "~/features/tutorial/tutorial-invitation.decision";
import { WaitlistInvitation } from "~/features/waitlist/_components/waitlist-invitation";
import { WeeklyClosingProvider } from "~/features/weekly-closing/weekly-closing-provider";
import { getSession } from "~/server/better-auth/server";
import { getStorefrontEligibility } from "~/server/services/waitlist/waitlist.service";
import { getWeeklyClosingSchedule } from "~/server/services/weekly-closing/weekly-closing.service";

export default async function StorefrontLayout({
	children,
}: Readonly<{ children: React.ReactNode }>) {
	const [session, schedule] = await Promise.all([
		getSession(),
		getWeeklyClosingSchedule(),
	]);
	const user = session?.user;
	const eligibility = await getStorefrontEligibility(
		user ? { role: user.role, email: user.email } : null,
	);

	return (
		<WeeklyClosingProvider
			schedule={schedule}
			serverNowIso={new Date().toISOString()}
		>
			<FavoritesProvider isAuthenticated={Boolean(user)}>
				<div className="font-sans" data-storefront="">
					<AnnouncementBar />
					<AppNavbar session={session} />
					{children}
					<CartSheet
						isAuthenticated={Boolean(user)}
						userId={user?.id ?? null}
					/>
					{/* Someone who cannot buy yet is invited to sign up, not to the tour. */}
					<TutorialInvitation
						eligible={
							isTutorialInvitationEligible(user) && eligibility.canConfirm
						}
					/>
					<WaitlistInvitation
						canConfirm={eligibility.canConfirm}
						onWaitlist={eligibility.onWaitlist}
						prefill={user ? { name: user.name, email: user.email } : null}
						trialEnabled={eligibility.trialEnabled}
					/>
				</div>
			</FavoritesProvider>
		</WeeklyClosingProvider>
	);
}
