import { z } from "zod";

import { legalDocumentKindSchema } from "~/schemas/legal-document.schemas";

export const LEGAL_DOCUMENT_BODY_MAX = 50_000;

export const adminLegalDocumentSchema = z.object({
	id: z.number().int().positive(),
	kind: legalDocumentKindSchema,
	version: z.number().int().positive(),
	body: z.string(),
	active: z.boolean(),
	/** Null while the version is a draft. */
	publishedAt: z.date().nullable(),
	createdByName: z.string().nullable(),
	createdAt: z.date(),
	updatedAt: z.date(),
});

export const legalDocumentListInputSchema = z.object({
	kind: legalDocumentKindSchema,
});

export const legalDocumentListOutputSchema = z.array(adminLegalDocumentSchema);

export const legalDocumentCreateDraftInputSchema = z.object({
	kind: legalDocumentKindSchema,
});

export const legalDocumentSaveDraftInputSchema = z.object({
	id: z.number().int().positive(),
	body: z
		.string()
		.trim()
		.min(1, "El texto no puede quedar vacío")
		.max(LEGAL_DOCUMENT_BODY_MAX, "El texto es demasiado largo"),
});

export const legalDocumentPublishInputSchema = z.object({
	id: z.number().int().positive(),
});

export type AdminLegalDocument = z.infer<typeof adminLegalDocumentSchema>;
export type LegalDocumentSaveDraftInput = z.infer<
	typeof legalDocumentSaveDraftInputSchema
>;
