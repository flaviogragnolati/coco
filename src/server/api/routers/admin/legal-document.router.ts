import {
	adminLegalDocumentSchema,
	legalDocumentCreateDraftInputSchema,
	legalDocumentListInputSchema,
	legalDocumentListOutputSchema,
	legalDocumentPublishInputSchema,
	legalDocumentSaveDraftInputSchema,
} from "~/schemas/admin/legal-document.schemas";
import { mapServiceError } from "~/server/api/_shared/map-service-error";
import {
	adminProcedure,
	createTRPCRouter,
	superadminProcedure,
} from "~/server/api/trpc";
import { toAdminActor } from "~/server/auth/auth.utils";
import * as legalDocumentService from "~/server/services/admin/legal-document.service";

// Any admin reads the versions; only a superadmin writes what customers accept.
export const legalDocumentRouter = createTRPCRouter({
	list: adminProcedure
		.input(legalDocumentListInputSchema)
		.output(legalDocumentListOutputSchema)
		.query(({ ctx, input }) => legalDocumentService.list(input.kind, ctx.db)),

	createDraft: superadminProcedure
		.input(legalDocumentCreateDraftInputSchema)
		.output(adminLegalDocumentSchema)
		.mutation(async ({ ctx, input }) => {
			try {
				return await legalDocumentService.createDraft(
					input.kind,
					toAdminActor(ctx.session.user),
					ctx.db,
				);
			} catch (error) {
				mapServiceError(error);
			}
		}),

	saveDraft: superadminProcedure
		.input(legalDocumentSaveDraftInputSchema)
		.output(adminLegalDocumentSchema)
		.mutation(async ({ ctx, input }) => {
			try {
				return await legalDocumentService.saveDraft(
					input,
					toAdminActor(ctx.session.user),
					ctx.db,
				);
			} catch (error) {
				mapServiceError(error);
			}
		}),

	publish: superadminProcedure
		.input(legalDocumentPublishInputSchema)
		.output(adminLegalDocumentSchema)
		.mutation(async ({ ctx, input }) => {
			try {
				return await legalDocumentService.publish(
					input.id,
					toAdminActor(ctx.session.user),
					ctx.db,
				);
			} catch (error) {
				mapServiceError(error);
			}
		}),
});
