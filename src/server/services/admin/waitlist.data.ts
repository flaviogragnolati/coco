import "server-only";

import type { Prisma } from "~/prisma/client";
import type { db } from "~/server/db";

type AdminDb = typeof db | Prisma.TransactionClient;

export const waitlistEntryAdminSelect = {
	id: true,
	name: true,
	email: true,
	whatsapp: true,
	enabledAt: true,
	createdAt: true,
	enabledBy: { select: { name: true } },
} satisfies Prisma.WaitlistEntrySelect;

export type WaitlistEntryAdminRecord = Prisma.WaitlistEntryGetPayload<{
	select: typeof waitlistEntryAdminSelect;
}>;

/** Oldest first: the order people signed up in. */
export async function listWaitlistEntries(database: AdminDb) {
	return database.waitlistEntry.findMany({
		orderBy: [{ createdAt: "asc" }, { id: "asc" }],
		select: waitlistEntryAdminSelect,
	});
}

export async function findWaitlistEntryById(database: AdminDb, id: number) {
	return database.waitlistEntry.findUnique({
		where: { id },
		select: waitlistEntryAdminSelect,
	});
}

export async function findWaitlistEntryIdByEmail(
	database: AdminDb,
	email: string,
) {
	return database.waitlistEntry.findUnique({
		where: { email },
		select: { id: true },
	});
}

export async function setWaitlistEntryEnabled(
	database: AdminDb,
	id: number,
	enabled: { at: Date; byId: string } | null,
) {
	return database.waitlistEntry.update({
		where: { id },
		data: {
			enabledAt: enabled?.at ?? null,
			enabledById: enabled?.byId ?? null,
		},
		select: waitlistEntryAdminSelect,
	});
}

export async function updateWaitlistEntryEmail(
	database: AdminDb,
	id: number,
	email: string,
) {
	return database.waitlistEntry.update({
		where: { id },
		data: { email },
		select: waitlistEntryAdminSelect,
	});
}

export async function createWaitlistEntry(
	database: AdminDb,
	input: { name: string; email: string; whatsapp: string | null },
) {
	return database.waitlistEntry.create({
		data: input,
		select: waitlistEntryAdminSelect,
	});
}

export async function readTrialStageEnabled(database: AdminDb) {
	const settings = await database.trialStageSettings.findUnique({
		where: { id: 1 },
		select: { enabled: true },
	});
	return settings?.enabled ?? false;
}

export async function upsertTrialStageEnabled(
	database: AdminDb,
	enabled: boolean,
) {
	const settings = await database.trialStageSettings.upsert({
		where: { id: 1 },
		create: { id: 1, enabled },
		update: { enabled },
		select: { enabled: true },
	});
	return settings.enabled;
}
