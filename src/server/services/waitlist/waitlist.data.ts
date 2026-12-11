import "server-only";

import type { Prisma } from "~/prisma/client";
import type { db } from "~/server/db";

type WaitlistDb = typeof db | Prisma.TransactionClient;

export async function countWaitlistEntriesSince(
	database: WaitlistDb,
	ipHash: string,
	since: Date,
) {
	return database.waitlistEntry.count({
		where: { ipHash, createdAt: { gte: since } },
	});
}

/** A repeated email keeps the first entry untouched. */
export async function createWaitlistEntryIfNew(
	database: WaitlistDb,
	input: {
		name: string;
		email: string;
		whatsapp: string | null;
		ipHash: string | null;
	},
) {
	await database.waitlistEntry.upsert({
		where: { email: input.email },
		create: input,
		update: {},
		select: { id: true },
	});
}

export async function findWaitlistEntryByEmail(
	database: WaitlistDb,
	email: string,
) {
	return database.waitlistEntry.findUnique({
		where: { email },
		select: { id: true, enabledAt: true },
	});
}

/** Off when no admin has saved the switch yet. */
export async function findTrialStageEnabled(database: WaitlistDb) {
	const settings = await database.trialStageSettings.findUnique({
		where: { id: 1 },
		select: { enabled: true },
	});
	return settings?.enabled ?? false;
}

export async function findUserRoleAndEmail(
	database: WaitlistDb,
	userId: string,
) {
	return database.user.findUnique({
		where: { id: userId },
		select: { role: true, email: true },
	});
}
