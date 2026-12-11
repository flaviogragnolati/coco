import type { Metadata } from "next";

import { requireUser } from "~/server/auth/route-guards";
import { FavoritesClient } from "./_components/favorites-client";

export const metadata: Metadata = {
	title: "Mis favoritos | CoCo",
};

export default async function FavoritesPage() {
	const { user } = await requireUser();
	return <FavoritesClient userId={user.id} />;
}
