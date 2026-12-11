import type { Metadata } from "next";
import { LegalDocumentClient } from "./_components/legal-document-client";

export const metadata: Metadata = {
	title: "Términos y condiciones",
};

export default function LegalDocumentPage() {
	return <LegalDocumentClient />;
}
