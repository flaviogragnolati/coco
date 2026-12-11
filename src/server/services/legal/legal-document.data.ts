import "server-only";

import type { Prisma } from "~/prisma/client";
import type { LegalDocumentKind } from "~/schemas/legal-document.schemas";
import type { db } from "~/server/db";

type LegalDb = typeof db | Prisma.TransactionClient;

/** The one active version of a kind; the partial unique index keeps it single. */
export async function findActiveLegalDocument(
	database: LegalDb,
	kind: LegalDocumentKind,
) {
	return database.legalDocument.findFirst({
		where: { kind, active: true, publishedAt: { not: null } },
		select: {
			id: true,
			kind: true,
			version: true,
			body: true,
			publishedAt: true,
		},
	});
}
