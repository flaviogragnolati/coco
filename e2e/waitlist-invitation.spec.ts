import { expect, type Page, test } from "@playwright/test";

// Read-only: it never sends the form, so it can run against any database.
// It only checks something while the trial stage is on there.
async function trialStageEnabled(page: Page) {
	const response = await page.request.get("/api/trpc/waitlist.eligibility");
	if (!response.ok()) return false;
	const body = (await response.json()) as {
		result?: { data?: { json?: { trialEnabled?: boolean } } };
	};
	return body.result?.data?.json?.trialEnabled === true;
}

test.use({
	viewport: { width: 375, height: 812 },
	// A browser that has never closed the window.
	storageState: { cookies: [], origins: [] },
});

test("on a phone the invitation is a bottom sheet that stays closed once closed", async ({
	page,
}) => {
	test.skip(
		!(await trialStageEnabled(page)),
		"La etapa de prueba está apagada en esta base",
	);

	await page.goto("/");
	const sheet = page.getByTestId("waitlist-invitation");
	await expect(sheet).toBeVisible();
	await expect(
		sheet.getByRole("heading", { name: "Estamos por arrancar" }),
	).toBeVisible();
	await expect(sheet.getByLabel("Nombre")).toBeVisible();
	await expect(sheet.getByLabel("Correo")).toBeVisible();
	await expect(sheet.getByLabel("WhatsApp (opcional)")).toBeVisible();
	await expect(sheet.getByRole("button", { name: "Anotarme" })).toBeVisible();
	await expect(
		sheet.getByRole("link", { name: "Términos y condiciones" }),
	).toHaveAttribute("href", "/terminos");

	// Full width at the bottom of the screen.
	await expect
		.poll(async () => {
			const box = await sheet.boundingBox();
			return box && [box.width, Math.round(box.y + box.height)];
		})
		.toEqual([375, 812]);

	await sheet
		.getByRole("button", { name: "Ahora no, solo quiero mirar" })
		.click();
	await expect(sheet).toBeHidden();

	await page.reload();
	await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();
	await expect(page.getByTestId("waitlist-invitation")).toHaveCount(0);
});

test("the invitation waits on the sign-in page", async ({ page }) => {
	test.skip(
		!(await trialStageEnabled(page)),
		"La etapa de prueba está apagada en esta base",
	);

	await page.goto("/login");
	await page.waitForLoadState("networkidle");
	await expect(page.getByTestId("waitlist-invitation")).toHaveCount(0);

	// The same browser on the home does get it: the page, not the stage, held it back.
	await page.goto("/");
	await expect(page.getByTestId("waitlist-invitation")).toBeVisible();
});
