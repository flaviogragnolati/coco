import "server-only";

import type { AdminLegalDocument } from "~/schemas/admin/legal-document.schemas";
import type { LegalDocumentKind } from "~/schemas/legal-document.schemas";
import type { db } from "~/server/db";
import { findUnknownPlaceholders } from "~/shared/common/legal-placeholders";
import type { AdminMutationActor } from "./_base/admin-audit";
import { writeAdminAuditLog } from "./_base/admin-audit";
import {
	AdminCrudError,
	throwConflict,
	throwNotFound,
} from "./_base/admin-crud.errors";
import {
	type AdminLegalDocumentRecord,
	activateLegalDocument,
	createLegalDocumentDraft,
	deactivateLegalDocuments,
	findLatestLegalDocument,
	findLegalDocumentById,
	listLegalDocumentVersions,
	updateLegalDocumentBody,
} from "./legal-document.data";

type AdminDb = typeof db;

const ENTITY = "legalDocument";
const ENTITY_LABEL = "Documento legal";
const PUBLISHED_IS_FROZEN =
	"Una versión publicada no se edita: creá un borrador nuevo.";

function toAdminLegalDocument(
	record: AdminLegalDocumentRecord,
): AdminLegalDocument {
	const { createdBy, ...rest } = record;
	return { ...rest, createdByName: createdBy?.name ?? null };
}

/** What the audit log keeps of a version: the text only when it changed. */
function auditSnapshot(record: AdminLegalDocumentRecord) {
	return {
		kind: record.kind,
		version: record.version,
		active: record.active,
		publishedAt: record.publishedAt,
	};
}

function assertKnownPlaceholders(body: string) {
	const unknown = findUnknownPlaceholders(body);
	if (unknown.length === 0) return;
	throw new AdminCrudError(
		"BAD_REQUEST",
		`Hay campos que no existen: ${unknown.map((key) => `{${key}}`).join(", ")}.`,
	);
}

export async function list(kind: LegalDocumentKind, database: AdminDb) {
	const records = await listLegalDocumentVersions(database, kind);
	return records.map(toAdminLegalDocument);
}

/**
 * A new draft that starts from the newest version's text. There is at most one
 * draft per kind: while one exists, creating another is a conflict.
 */
export async function createDraft(
	kind: LegalDocumentKind,
	actor: AdminMutationActor,
	database: AdminDb,
) {
	return database.$transaction(async (tx) => {
		const latest = await findLatestLegalDocument(tx, kind);
		if (latest && latest.publishedAt === null) {
			throwConflict(
				`Ya hay un borrador de la versión ${latest.version}: seguí editando ese.`,
			);
		}

		const draft = await createLegalDocumentDraft(tx, {
			kind,
			version: (latest?.version ?? 0) + 1,
			body: latest?.body ?? "",
			createdById: actor.id,
		});

		await writeAdminAuditLog(tx, {
			action: "legalDocument.createDraft",
			actor,
			entityType: ENTITY,
			entityId: String(draft.id),
			after: auditSnapshot(draft),
		});

		return toAdminLegalDocument(draft);
	});
}

export async function saveDraft(
	input: { id: number; body: string },
	actor: AdminMutationActor,
	database: AdminDb,
) {
	assertKnownPlaceholders(input.body);

	return database.$transaction(async (tx) => {
		const before = await findLegalDocumentById(tx, input.id);
		if (!before) throwNotFound(ENTITY_LABEL);
		if (before.publishedAt !== null) throwConflict(PUBLISHED_IS_FROZEN);

		const after = await updateLegalDocumentBody(tx, input.id, input.body);

		await writeAdminAuditLog(tx, {
			action: "legalDocument.saveDraft",
			actor,
			entityType: ENTITY,
			entityId: String(after.id),
			before: { ...auditSnapshot(before), body: before.body },
			after: { ...auditSnapshot(after), body: after.body },
		});

		return toAdminLegalDocument(after);
	});
}

/**
 * Makes a draft the active version of its kind and retires the previous one,
 * in one transaction. Orders keep pointing at the version they accepted.
 */
export async function publish(
	id: number,
	actor: AdminMutationActor,
	database: AdminDb,
	now: Date = new Date(),
) {
	return database.$transaction(async (tx) => {
		const draft = await findLegalDocumentById(tx, id);
		if (!draft) throwNotFound(ENTITY_LABEL);
		if (draft.publishedAt !== null) {
			throwConflict("Esta versión ya está publicada.");
		}
		if (draft.body.trim() === "") {
			throw new AdminCrudError("BAD_REQUEST", "El texto no puede quedar vacío");
		}
		assertKnownPlaceholders(draft.body);

		await deactivateLegalDocuments(tx, draft.kind);
		const published = await activateLegalDocument(tx, id, now);

		await writeAdminAuditLog(tx, {
			action: "legalDocument.publish",
			actor,
			entityType: ENTITY,
			entityId: String(published.id),
			before: auditSnapshot(draft),
			after: auditSnapshot(published),
		});

		return toAdminLegalDocument(published);
	});
}
