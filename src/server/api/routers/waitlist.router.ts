import { TRPCError } from "@trpc/server";

import {
	purchaseEligibilitySchema,
	waitlistJoinInputSchema,
} from "~/schemas/waitlist.schemas";
import { clientIpFrom } from "~/server/api/client-ip";
import { createTRPCRouter, publicProcedure } from "~/server/api/trpc";
import { appLogger } from "~/server/services/logging/app-logger.service";
import * as waitlistService from "~/server/services/waitlist/waitlist.service";

export const waitlistRouter = createTRPCRouter({
	join: publicProcedure
		.input(waitlistJoinInputSchema)
		.mutation(async ({ ctx, input }) => {
			try {
				await waitlistService.join(input, ctx.db, clientIpFrom(ctx.headers));
			} catch (error) {
				if (error instanceof TRPCError) throw error;
				// Anonymous callers must not see raw database errors.
				appLogger.error("waitlistJoinFailed", {
					error: error instanceof Error ? error.message : String(error),
				});
				throw new TRPCError({
					code: "INTERNAL_SERVER_ERROR",
					message: "No pudimos anotarte. Probá de nuevo en un rato.",
				});
			}
		}),

	/** Guests get the stage alone; a session also learns whether it may buy. */
	eligibility: publicProcedure
		.output(purchaseEligibilitySchema)
		.query(({ ctx }) => {
			const user = ctx.session?.user;
			return waitlistService.getEligibility(
				user ? { role: user.role, email: user.email } : null,
				ctx.db,
			);
		}),
});
