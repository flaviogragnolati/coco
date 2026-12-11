import "server-only";

import type { Prisma } from "~/prisma/client";
import type {
	LegalDocumentKind,
	PublishedLegalDocument,
} from "~/schemas/legal-document.schemas";
import { db } from "~/server/db";
import { getPublicTransferDiscountPercent } from "~/server/services/payments/external/external-payment-config.service";
import { getWeeklyClosingSchedule } from "~/server/services/weekly-closing/weekly-closing.service";
import { resolveLegalPlaceholders } from "~/shared/common/legal-placeholders";
import { findActiveLegalDocument } from "./legal-document.data";

type LegalDb = typeof db | Prisma.TransactionClient;

/**
 * The active version of a legal document, with the closing, the lead time and
 * the transfer discount filled in as they stand now (ADR 0009). Null when no
 * version was published: there is no fallback text.
 */
export async function getActiveLegalDocument(
	kind: LegalDocumentKind,
	database: LegalDb = db,
): Promise<PublishedLegalDocument | null> {
	const document = await findActiveLegalDocument(database, kind);
	if (!document?.publishedAt) return null;

	// One at a time: inside a transaction the client runs a query at once.
	const schedule = await getWeeklyClosingSchedule();
	const transferDiscountPercent =
		await getPublicTransferDiscountPercent(database);

	return {
		id: document.id,
		kind: document.kind,
		version: document.version,
		publishedAt: document.publishedAt,
		text: resolveLegalPlaceholders(document.body, {
			schedule,
			transferDiscountPercent,
		}),
	};
}
