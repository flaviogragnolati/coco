import "server-only";

import type {
	WaitlistAddInput,
	WaitlistEntryAdmin,
} from "~/schemas/admin/waitlist.schemas";
import type { db } from "~/server/db";
import type { AdminMutationActor } from "./_base/admin-audit";
import { writeAdminAuditLog } from "./_base/admin-audit";
import { throwConflict, throwNotFound } from "./_base/admin-crud.errors";
import {
	createWaitlistEntry,
	findWaitlistEntryById,
	findWaitlistEntryIdByEmail,
	listWaitlistEntries,
	readTrialStageEnabled,
	setWaitlistEntryEnabled,
	updateWaitlistEntryEmail,
	upsertTrialStageEnabled,
	type WaitlistEntryAdminRecord,
} from "./waitlist.data";

type AdminDb = typeof db;

const ENTITY = "waitlistEntry";
const ENTITY_LABEL = "Anotado";
const EMAIL_TAKEN = "Ese correo ya está en la lista.";

function toAdmin(record: WaitlistEntryAdminRecord): WaitlistEntryAdmin {
	const { enabledBy, ...rest } = record;
	return { ...rest, enabledByName: enabledBy?.name ?? null };
}

// Only the enablement: names, emails and phones stay out of audit_log.
function auditSnapshot(record: WaitlistEntryAdminRecord) {
	return { id: record.id, enabledAt: record.enabledAt };
}

export async function overview(database: AdminDb) {
	const [trialEnabled, entries] = await Promise.all([
		readTrialStageEnabled(database),
		listWaitlistEntries(database),
	]);
	return { trialEnabled, entries: entries.map(toAdmin) };
}

export async function setTrialStage(
	enabled: boolean,
	actor: AdminMutationActor,
	database: AdminDb,
) {
	return database.$transaction(async (tx) => {
		const before = await readTrialStageEnabled(tx);
		const after = await upsertTrialStageEnabled(tx, enabled);
		await writeAdminAuditLog(tx, {
			action: "trialStageSettings.update",
			actor,
			entityType: "trialStageSettings",
			entityId: "1",
			before: { enabled: before },
			after: { enabled: after },
		});
		return { enabled: after };
	});
}

export async function setEnabled(
	input: { id: number; enabled: boolean },
	actor: AdminMutationActor,
	database: AdminDb,
	now: Date = new Date(),
) {
	return database.$transaction(async (tx) => {
		const before = await findWaitlistEntryById(tx, input.id);
		if (!before) throwNotFound(ENTITY_LABEL);
		// Enabling twice keeps the first date and admin.
		if ((before.enabledAt !== null) === input.enabled) return toAdmin(before);

		const after = await setWaitlistEntryEnabled(
			tx,
			input.id,
			input.enabled ? { at: now, byId: actor.id } : null,
		);
		await writeAdminAuditLog(tx, {
			action: input.enabled ? "waitlistEntry.enable" : "waitlistEntry.disable",
			actor,
			entityType: ENTITY,
			entityId: String(after.id),
			before: auditSnapshot(before),
			after: auditSnapshot(after),
		});
		return toAdmin(after);
	});
}

/** For someone who signs in to Google under another address than they gave. */
export async function updateEmail(
	input: { id: number; email: string },
	actor: AdminMutationActor,
	database: AdminDb,
) {
	return database.$transaction(async (tx) => {
		const before = await findWaitlistEntryById(tx, input.id);
		if (!before) throwNotFound(ENTITY_LABEL);
		if (before.email === input.email) return toAdmin(before);

		const taken = await findWaitlistEntryIdByEmail(tx, input.email);
		if (taken) throwConflict(EMAIL_TAKEN);

		const after = await updateWaitlistEntryEmail(tx, input.id, input.email);
		await writeAdminAuditLog(tx, {
			action: "waitlistEntry.updateEmail",
			actor,
			entityType: ENTITY,
			entityId: String(after.id),
			metadata: { field: "email" },
		});
		return toAdmin(after);
	});
}

export async function add(
	input: WaitlistAddInput,
	actor: AdminMutationActor,
	database: AdminDb,
) {
	return database.$transaction(async (tx) => {
		const taken = await findWaitlistEntryIdByEmail(tx, input.email);
		if (taken) throwConflict(EMAIL_TAKEN);

		const created = await createWaitlistEntry(tx, input);
		await writeAdminAuditLog(tx, {
			action: "waitlistEntry.add",
			actor,
			entityType: ENTITY,
			entityId: String(created.id),
			after: auditSnapshot(created),
		});
		return toAdmin(created);
	});
}
