import { expect, test } from "@playwright/test";

test("the terms page shows the published version, resolved, without test text", async ({
	page,
}) => {
	const response = await page.goto("/terminos");

	expect(response?.ok()).toBe(true);
	await expect(
		page.getByRole("heading", {
			level: 1,
			name: "Términos y condiciones del pedido",
		}),
	).toBeVisible();
	await expect(
		page.getByText(/^Versión \d+ · publicada el \d{2}\/\d{2}\/\d{4}$/),
	).toBeVisible();
	const body = page.locator("article");
	await expect(body).toContainText("Los pedidos cierran los ");
	await expect(body).not.toContainText("TEXTO DE PRUEBA");
	// Every placeholder is resolved before a customer reads it.
	await expect(body).not.toContainText(/\{[a-z_]+\}/);
});

test("the home footer leads to the terms page", async ({ page }) => {
	await page.goto("/");

	const link = page
		.locator("footer")
		.getByRole("link", { name: "Términos y condiciones" });
	await expect(link).toHaveAttribute("href", "/terminos");
	await link.click();
	await expect(page).toHaveURL(/\/terminos$/);
});
