import "server-only";

import type { Prisma } from "~/prisma/client";
import type { LegalDocumentKind } from "~/schemas/legal-document.schemas";
import type { db } from "~/server/db";

type AdminDb = typeof db | Prisma.TransactionClient;

export const adminLegalDocumentSelect = {
	id: true,
	kind: true,
	version: true,
	body: true,
	active: true,
	publishedAt: true,
	createdAt: true,
	updatedAt: true,
	createdBy: { select: { name: true } },
} satisfies Prisma.LegalDocumentSelect;

export type AdminLegalDocumentRecord = Prisma.LegalDocumentGetPayload<{
	select: typeof adminLegalDocumentSelect;
}>;

/** Newest version first. */
export async function listLegalDocumentVersions(
	database: AdminDb,
	kind: LegalDocumentKind,
) {
	return database.legalDocument.findMany({
		where: { kind },
		orderBy: { version: "desc" },
		select: adminLegalDocumentSelect,
	});
}

export async function findLegalDocumentById(database: AdminDb, id: number) {
	return database.legalDocument.findUnique({
		where: { id },
		select: adminLegalDocumentSelect,
	});
}

export async function findLatestLegalDocument(
	database: AdminDb,
	kind: LegalDocumentKind,
) {
	return database.legalDocument.findFirst({
		where: { kind },
		orderBy: { version: "desc" },
		select: adminLegalDocumentSelect,
	});
}

export async function createLegalDocumentDraft(
	database: AdminDb,
	input: {
		kind: LegalDocumentKind;
		version: number;
		body: string;
		createdById: string;
	},
) {
	return database.legalDocument.create({
		data: input,
		select: adminLegalDocumentSelect,
	});
}

export async function updateLegalDocumentBody(
	database: AdminDb,
	id: number,
	body: string,
) {
	return database.legalDocument.update({
		where: { id },
		data: { body },
		select: adminLegalDocumentSelect,
	});
}

export async function deactivateLegalDocuments(
	database: AdminDb,
	kind: LegalDocumentKind,
) {
	await database.legalDocument.updateMany({
		where: { kind, active: true },
		data: { active: false },
	});
}

export async function activateLegalDocument(
	database: AdminDb,
	id: number,
	publishedAt: Date,
) {
	return database.legalDocument.update({
		where: { id },
		data: { active: true, publishedAt },
		select: adminLegalDocumentSelect,
	});
}
