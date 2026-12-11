import { z } from "zod";

export const legalDocumentKindSchema = z.enum(["terms", "privacy", "returns"]);

/** A published version with its placeholders already resolved (ADR 0009). */
export const publishedLegalDocumentSchema = z.object({
	id: z.number().int().positive(),
	kind: legalDocumentKindSchema,
	version: z.number().int().positive(),
	publishedAt: z.date(),
	text: z.string(),
});

export type LegalDocumentKind = z.infer<typeof legalDocumentKindSchema>;
export type PublishedLegalDocument = z.infer<
	typeof publishedLegalDocumentSchema
>;
