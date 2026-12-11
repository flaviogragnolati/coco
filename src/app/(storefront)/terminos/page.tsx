import type { Metadata } from "next";
import Link from "next/link";

import { LegalMarkdown } from "~/components/legal-markdown";
import { HomeFooter } from "~/features/home/_components/home-footer";
import { getActiveLegalDocument } from "~/server/services/legal/legal-document.service";
import { formatDateNumeric } from "~/shared/common/date.helpers";

export const metadata: Metadata = {
	title: "Términos y condiciones | CoCo",
	description:
		"Los términos que aceptás al confirmar un pedido en CoCo: cierre semanal, pago, entrega, arrepentimiento y tus datos.",
};

// The closing, the lead time and the discount are read on every request.
export const dynamic = "force-dynamic";

export default async function TermsPage() {
	const terms = await getActiveLegalDocument("terms");

	return (
		<main className="flex min-h-screen flex-col">
			<div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-10 md:px-6 md:py-14">
				<nav
					aria-label="Ruta de navegación"
					className="text-muted-foreground text-sm"
				>
					<ol className="flex gap-1.5">
						<li>
							<Link className="underline underline-offset-4" href="/">
								Inicio
							</Link>
						</li>
						<li aria-hidden="true">/</li>
						<li aria-current="page">Términos y condiciones</li>
					</ol>
				</nav>
				{terms ? (
					<article className="flex flex-col gap-4">
						<p className="text-muted-foreground text-sm">
							Versión {terms.version} · publicada el{" "}
							{formatDateNumeric(terms.publishedAt)}
						</p>
						<LegalMarkdown
							className="text-base/relaxed [&_h1]:font-extrabold [&_h1]:font-heading [&_h1]:text-3xl [&_h1]:tracking-tight"
							text={terms.text}
						/>
					</article>
				) : (
					<p>Todavía no publicamos los términos y condiciones.</p>
				)}
			</div>
			<HomeFooter />
		</main>
	);
}
