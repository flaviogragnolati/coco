import type { Metadata } from "next";

import { Eyebrow } from "~/components/eyebrow";
import { OperationBoard } from "~/features/admin/board/operation-board";
import { CartTraceabilitySearchCard } from "~/features/admin/shell/cart-traceability-search-card";
import { getSession } from "~/server/better-auth/server";

export const metadata: Metadata = {
	title: "Inicio",
};

export default async function AdminPage() {
	// The admin layout already gated this route with `requireAdmin()`.
	const session = await getSession();
	const firstName = session?.user.name.split(" ").at(0);

	return (
		<div className="flex w-full flex-col gap-5">
			<section className="flex flex-col gap-1 rounded-2xl bg-brand-ink px-5 py-5 text-brand-ink-foreground md:px-6">
				<Eyebrow>Administración</Eyebrow>
				<h1 className="text-balance font-heading font-semibold text-xl md:text-2xl">
					{firstName ? `Hola, ${firstName}` : "Hola"}
				</h1>
			</section>

			<OperationBoard />

			<CartTraceabilitySearchCard />
		</div>
	);
}
