"use client";

import { LegalMarkdown } from "~/components/legal-markdown";
import { Button } from "~/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "~/components/ui/dialog";
import type { PublishedLegalDocument } from "~/schemas/legal-document.schemas";
import { formatDateNumeric } from "~/shared/common/date.helpers";

/** The terms text behind the checkbox link; "Aceptar" ticks the box. */
export function TermsDialog({
	open,
	onOpenChange,
	terms,
	onAccept,
}: {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	/** Null while no version is published: there is nothing to accept. */
	terms: PublishedLegalDocument | null;
	onAccept: () => void;
}) {
	return (
		<Dialog onOpenChange={onOpenChange} open={open}>
			<DialogContent className="sm:max-w-2xl">
				<DialogHeader>
					<DialogTitle>Términos y condiciones</DialogTitle>
					<DialogDescription>
						{terms
							? `Lo que aceptás al confirmar. Versión ${terms.version}, publicada el ${formatDateNumeric(terms.publishedAt)}; tu pedido la guarda.`
							: "Estamos actualizando los términos y condiciones. Probá de nuevo en un rato."}
					</DialogDescription>
				</DialogHeader>
				{terms ? (
					<div className="max-h-[55vh] overflow-y-auto rounded-2xl bg-muted/50 p-4">
						<LegalMarkdown text={terms.text} />
					</div>
				) : null}
				<DialogFooter>
					<Button
						onClick={() => onOpenChange(false)}
						type="button"
						variant="outline"
					>
						Cerrar
					</Button>
					<Button
						disabled={!terms}
						onClick={() => {
							onAccept();
							onOpenChange(false);
						}}
						type="button"
					>
						Aceptar
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
