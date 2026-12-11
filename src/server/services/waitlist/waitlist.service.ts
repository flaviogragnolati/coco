import "server-only";

import { TRPCError } from "@trpc/server";

import { env } from "~/env";
import type {
	PurchaseEligibility,
	WaitlistJoinInput,
} from "~/schemas/waitlist.schemas";
import { db } from "~/server/db";
import { hashClientIp } from "~/server/services/_base/client-ip-hash";
import { appLogger } from "~/server/services/logging/app-logger.service";
import type { UserRole } from "~/shared/common/admin-crud/user.types";
import {
	canConfirmOrders,
	TRIAL_STAGE_REFUSAL,
} from "./purchase-eligibility.decision";
import {
	countWaitlistEntriesSince,
	createWaitlistEntryIfNew,
	findTrialStageEnabled,
	findUserRoleAndEmail,
	findWaitlistEntryByEmail,
} from "./waitlist.data";

const MAX_ENTRIES_PER_IP = 5;
const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000;
const IP_HASH_PURPOSE = "waitlist-ip-hash";

type WaitlistDb = typeof db;

/**
 * Signs someone up for the trial stage. A filled honeypot and a repeated
 * email both answer like a new sign-up, so the form never reveals who is
 * already on the list; neither counts toward the rate limit.
 */
export async function join(
	{ website, ...entry }: WaitlistJoinInput,
	database: WaitlistDb,
	clientIp: string | null,
) {
	if (website?.trim()) return;

	const existing = await findWaitlistEntryByEmail(database, entry.email);
	if (existing) return;

	const secret = env.BETTER_AUTH_SECRET;
	const ipHash =
		clientIp && secret ? hashClientIp(clientIp, secret, IP_HASH_PURPOSE) : null;

	if (ipHash) {
		const recent = await countWaitlistEntriesSince(
			database,
			ipHash,
			new Date(Date.now() - RATE_LIMIT_WINDOW_MS),
		);
		if (recent >= MAX_ENTRIES_PER_IP) {
			throw new TRPCError({
				code: "TOO_MANY_REQUESTS",
				message: "Recibimos muchas inscripciones desde acá. Probá en un rato.",
			});
		}
	}

	await createWaitlistEntryIfNew(database, { ...entry, ipHash });
}

async function readEligibility(
	viewer: { role: UserRole; email: string } | null,
	database: WaitlistDb,
): Promise<PurchaseEligibility> {
	const trialEnabled = await findTrialStageEnabled(database);
	if (!viewer)
		return { trialEnabled, canConfirm: !trialEnabled, onWaitlist: false };

	const entry = await findWaitlistEntryByEmail(
		database,
		viewer.email.trim().toLowerCase(),
	);
	const enabledEmails = new Set<string>(
		entry?.enabledAt ? [viewer.email.trim().toLowerCase()] : [],
	);
	return {
		trialEnabled,
		canConfirm: canConfirmOrders({ trialEnabled, ...viewer, enabledEmails }),
		onWaitlist: entry !== null,
	};
}

/** What the storefront shows: the invitation, the checkout notice. */
export async function getEligibility(
	viewer: { role: UserRole; email: string } | null,
	database: WaitlistDb = db,
) {
	return readEligibility(viewer, database);
}

/**
 * The server-side guard of the trial stage, run before confirming creates
 * anything. The screen only mirrors it.
 */
export async function assertCanConfirmOrders(
	userId: string,
	database: WaitlistDb = db,
) {
	if (!(await findTrialStageEnabled(database))) return;

	const user = await findUserRoleAndEmail(database, userId);
	const eligibility = await readEligibility(
		user ? { role: user.role, email: user.email } : null,
		database,
	);
	if (eligibility.canConfirm) return;

	appLogger.info("checkoutRefusedTrialStage", { userId });
	throw new TRPCError({ code: "FORBIDDEN", message: TRIAL_STAGE_REFUSAL });
}

const OPEN_TO_ALL: PurchaseEligibility = {
	trialEnabled: false,
	canConfirm: true,
	onWaitlist: false,
};

/**
 * The storefront layout's read. Every page waits on it, so a failed read
 * shows no invitation instead of taking the page down; `confirmAndPay`
 * still enforces the stage on its own.
 */
export async function getStorefrontEligibility(
	viewer: { role: UserRole; email: string } | null,
): Promise<PurchaseEligibility> {
	try {
		return await readEligibility(viewer, db);
	} catch (error) {
		appLogger.error("trialStageReadFailed", {
			error: error instanceof Error ? error.message : String(error),
		});
		return OPEN_TO_ALL;
	}
}
