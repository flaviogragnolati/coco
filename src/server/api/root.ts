import { createCallerFactory, createTRPCRouter } from "~/server/api/trpc";
import { adminRouter } from "./routers/admin.router";
import { cartRouter } from "./routers/cart.router";
import { catalogRouter } from "./routers/catalog.router";
import { checkoutRouter } from "./routers/checkout.router";
import { companyRouter } from "./routers/company.router";
import { favoritesRouter } from "./routers/favorites.router";
import { ordersRouter } from "./routers/orders.router";
import { profileRouter } from "./routers/profile.router";
import { supplierApplicationRouter } from "./routers/supplier-application.router";
import { trackingRouter } from "./routers/tracking.router";
import { waitlistRouter } from "./routers/waitlist.router";

/**
 * This is the primary router for your server.
 *
 * All routers added in /api/routers should be manually added here.
 */
export const appRouter = createTRPCRouter({
	admin: adminRouter,
	cart: cartRouter,
	catalog: catalogRouter,
	checkout: checkoutRouter,
	company: companyRouter,
	favorites: favoritesRouter,
	orders: ordersRouter,
	profile: profileRouter,
	supplierApplication: supplierApplicationRouter,
	waitlist: waitlistRouter,
	tracking: trackingRouter,
});

// export type definition of API
export type AppRouter = typeof appRouter;

/**
 * Create a server-side caller for the tRPC API.
 * @example
 * const trpc = createCaller(createContext);
 * const res = await trpc.post.all();
 *       ^? Post[]
 */
export const createCaller = createCallerFactory(appRouter);
