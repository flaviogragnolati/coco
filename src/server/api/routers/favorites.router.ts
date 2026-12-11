import {
	favoriteListOutputSchema,
	favoriteProductIdsOutputSchema,
	favoriteProductInputSchema,
} from "~/schemas/favorites.schemas";
import { createTRPCRouter, protectedProcedure } from "~/server/api/trpc";
import * as favoritesService from "~/server/services/favorites/favorites.service";

export const favoritesRouter = createTRPCRouter({
	list: protectedProcedure
		.output(favoriteListOutputSchema)
		.query(({ ctx }) => favoritesService.list(ctx.session.user.id)),

	/** What the hearts read: cheap enough to load with every catalog page. */
	productIds: protectedProcedure
		.output(favoriteProductIdsOutputSchema)
		.query(({ ctx }) => favoritesService.productIds(ctx.session.user.id)),

	add: protectedProcedure
		.input(favoriteProductInputSchema)
		.mutation(({ ctx, input }) =>
			favoritesService.add(ctx.session.user.id, input.productId),
		),

	remove: protectedProcedure
		.input(favoriteProductInputSchema)
		.mutation(({ ctx, input }) =>
			favoritesService.remove(ctx.session.user.id, input.productId),
		),
});
