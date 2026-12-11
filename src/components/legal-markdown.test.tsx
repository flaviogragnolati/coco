import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";

import { LegalMarkdown } from "./legal-markdown";

test("renders headings, numbered clauses with bold titles and continuation paragraphs", () => {
	const html = renderToStaticMarkup(
		<LegalMarkdown
			text={[
				"# Términos y condiciones del pedido",
				"",
				"1. **Pago.** Pagás al confirmar.",
				"2. **Entrega.** Te avisamos.",
				"",
				"   Tenés una semana para retirarlo.",
			].join("\n")}
		/>,
	);

	expect(html).toContain("<h1");
	expect(html).toContain("Términos y condiciones del pedido</h1>");
	expect(html).toContain("<ol");
	expect(html).toContain('<strong class="font-semibold">Pago.</strong>');
	expect(html).toContain("Tenés una semana para retirarlo.</p>");
});

test("does not render raw HTML from the body", () => {
	const html = renderToStaticMarkup(
		<LegalMarkdown text={'Hola <script>alert("x")</script> <b>negrita</b>'} />,
	);

	expect(html).not.toContain("<script");
	expect(html).not.toContain("<b>");
});
