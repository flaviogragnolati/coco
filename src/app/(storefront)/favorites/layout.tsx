import type { ReactNode } from "react";

import { PageHeader } from "~/components/page-header";
import { requireUser } from "~/server/auth/route-guards";

/** "Mis favoritos": the products a customer saved for the weekly purchase. */
export default async function FavoritesLayout({
	children,
}: {
	children: ReactNode;
}) {
	await requireUser();

	return (
		<main className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-8 md:px-6">
			<PageHeader eyebrow="Mi cuenta" title="Mis favoritos" tone="storefront" />
			{children}
		</main>
	);
}
