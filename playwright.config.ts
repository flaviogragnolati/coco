import { defineConfig, devices } from "@playwright/test";

const PORT = 3000;
const baseURL = `http://localhost:${PORT}`;

export default defineConfig({
	testDir: "./e2e",
	fullyParallel: true,
	forbidOnly: !!process.env.CI,
	retries: process.env.CI ? 2 : 0,
	reporter: "list",
	use: {
		baseURL,
		trace: "on-first-retry",
		// The trial stage's sign-up window would cover every page while the
		// stage is on; specs start with it already closed. Its own spec resets.
		storageState: "e2e/storage-state.json",
	},
	projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
	// Reuses an already-running `pnpm dev` locally; boots one in CI.
	webServer: {
		command: "pnpm dev",
		url: baseURL,
		reuseExistingServer: !process.env.CI,
		timeout: 120_000,
	},
});
