import { z } from "zod";

import {
	trialStageSetInputSchema,
	waitlistAddInputSchema,
	waitlistEntryAdminSchema,
	waitlistOverviewSchema,
	waitlistSetEnabledInputSchema,
	waitlistUpdateEmailInputSchema,
} from "~/schemas/admin/waitlist.schemas";
import { mapServiceError } from "~/server/api/_shared/map-service-error";
import {
	adminProcedure,
	createTRPCRouter,
	superadminProcedure,
} from "~/server/api/trpc";
import { toAdminActor } from "~/server/auth/auth.utils";
import * as waitlistService from "~/server/services/admin/waitlist.service";

// Any admin manages the list; only a superadmin turns the stage on or off,
// since it decides who can buy at all.
export const waitlistAdminRouter = createTRPCRouter({
	overview: adminProcedure
		.output(waitlistOverviewSchema)
		.query(({ ctx }) => waitlistService.overview(ctx.db)),

	setTrialStage: superadminProcedure
		.input(trialStageSetInputSchema)
		.output(z.object({ enabled: z.boolean() }))
		.mutation(({ ctx, input }) =>
			waitlistService.setTrialStage(
				input.enabled,
				toAdminActor(ctx.session.user),
				ctx.db,
			),
		),

	setEnabled: adminProcedure
		.input(waitlistSetEnabledInputSchema)
		.output(waitlistEntryAdminSchema)
		.mutation(async ({ ctx, input }) => {
			try {
				return await waitlistService.setEnabled(
					input,
					toAdminActor(ctx.session.user),
					ctx.db,
				);
			} catch (error) {
				mapServiceError(error);
			}
		}),

	updateEmail: adminProcedure
		.input(waitlistUpdateEmailInputSchema)
		.output(waitlistEntryAdminSchema)
		.mutation(async ({ ctx, input }) => {
			try {
				return await waitlistService.updateEmail(
					input,
					toAdminActor(ctx.session.user),
					ctx.db,
				);
			} catch (error) {
				mapServiceError(error);
			}
		}),

	add: adminProcedure
		.input(waitlistAddInputSchema)
		.output(waitlistEntryAdminSchema)
		.mutation(async ({ ctx, input }) => {
			try {
				return await waitlistService.add(
					input,
					toAdminActor(ctx.session.user),
					ctx.db,
				);
			} catch (error) {
				mapServiceError(error);
			}
		}),
});
