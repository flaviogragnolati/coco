import { beforeEach, describe, expect, it, vi } from "vitest";

const mockEnv = vi.hoisted(() => ({
	BETTER_AUTH_SECRET: "test-secret" as string | undefined,
}));

vi.mock("server-only", () => ({}));
vi.mock("~/env", () => ({ env: mockEnv }));
vi.mock("~/server/db", () => ({ db: {} }));
vi.mock("./waitlist.data", () => ({
	countWaitlistEntriesSince: vi.fn(),
	createWaitlistEntryIfNew: vi.fn(),
	findTrialStageEnabled: vi.fn(),
	findUserRoleAndEmail: vi.fn(),
	findWaitlistEntryByEmail: vi.fn(),
}));

import { waitlistJoinInputSchema } from "~/schemas/waitlist.schemas";
import {
	countWaitlistEntriesSince,
	createWaitlistEntryIfNew,
	findTrialStageEnabled,
	findUserRoleAndEmail,
	findWaitlistEntryByEmail,
} from "./waitlist.data";
import {
	assertCanConfirmOrders,
	getEligibility,
	join,
} from "./waitlist.service";

const database = {} as never;
const clientIp = "190.12.34.56";

beforeEach(() => {
	vi.clearAllMocks();
	mockEnv.BETTER_AUTH_SECRET = "test-secret";
	vi.mocked(countWaitlistEntriesSince).mockResolvedValue(0);
	vi.mocked(findWaitlistEntryByEmail).mockResolvedValue(null);
	vi.mocked(findTrialStageEnabled).mockResolvedValue(true);
});

describe("join", () => {
	it("stores a new entry with the email lowercased and a hashed IP", async () => {
		const input = waitlistJoinInputSchema.parse({
			name: " Ana Pérez ",
			email: " Ana@Example.COM ",
			whatsapp: "",
		});

		await join(input, database, clientIp);

		const stored = vi.mocked(createWaitlistEntryIfNew).mock.calls[0]?.[1];
		expect(stored).toMatchObject({
			name: "Ana Pérez",
			email: "ana@example.com",
			whatsapp: null,
		});
		expect(stored?.ipHash).toMatch(/^[0-9a-f]{64}$/);
		expect(stored?.ipHash).not.toContain(clientIp);
	});

	it("answers a repeated email, whatever its case, without a second row", async () => {
		vi.mocked(findWaitlistEntryByEmail).mockResolvedValue({
			id: 1,
			enabledAt: null,
		});
		const input = waitlistJoinInputSchema.parse({
			name: "Ana",
			email: "ANA@example.com",
		});

		await expect(join(input, database, clientIp)).resolves.toBeUndefined();

		expect(findWaitlistEntryByEmail).toHaveBeenCalledWith(
			database,
			"ana@example.com",
		);
		expect(createWaitlistEntryIfNew).not.toHaveBeenCalled();
	});

	it("discards a filled honeypot silently", async () => {
		const input = waitlistJoinInputSchema.parse({
			name: "Bot",
			email: "bot@example.com",
			website: "https://spam.example",
		});

		await expect(join(input, database, clientIp)).resolves.toBeUndefined();
		expect(createWaitlistEntryIfNew).not.toHaveBeenCalled();
		expect(countWaitlistEntriesSince).not.toHaveBeenCalled();
	});

	it("brakes too many sign-ups from one IP", async () => {
		vi.mocked(countWaitlistEntriesSince).mockResolvedValue(5);
		const input = waitlistJoinInputSchema.parse({
			name: "Ana",
			email: "ana@example.com",
		});

		await expect(join(input, database, clientIp)).rejects.toMatchObject({
			code: "TOO_MANY_REQUESTS",
		});
		expect(createWaitlistEntryIfNew).not.toHaveBeenCalled();
	});
});

describe("getEligibility", () => {
	it("lets a guest buy only while the stage is off", async () => {
		await expect(getEligibility(null, database)).resolves.toEqual({
			trialEnabled: true,
			canConfirm: false,
			onWaitlist: false,
		});
		vi.mocked(findTrialStageEnabled).mockResolvedValue(false);
		await expect(getEligibility(null, database)).resolves.toMatchObject({
			canConfirm: true,
		});
	});

	it("tells a listed but not enabled customer apart from an enabled one", async () => {
		const viewer = { role: "user" as const, email: "Ana@example.com" };
		vi.mocked(findWaitlistEntryByEmail).mockResolvedValue({
			id: 1,
			enabledAt: null,
		});
		await expect(getEligibility(viewer, database)).resolves.toEqual({
			trialEnabled: true,
			canConfirm: false,
			onWaitlist: true,
		});

		vi.mocked(findWaitlistEntryByEmail).mockResolvedValue({
			id: 1,
			enabledAt: new Date(),
		});
		await expect(getEligibility(viewer, database)).resolves.toMatchObject({
			canConfirm: true,
		});
	});
});

describe("assertCanConfirmOrders", () => {
	it("reads nothing else while the stage is off", async () => {
		vi.mocked(findTrialStageEnabled).mockResolvedValue(false);

		await expect(
			assertCanConfirmOrders("user-1", database),
		).resolves.toBeUndefined();
		expect(findUserRoleAndEmail).not.toHaveBeenCalled();
	});

	it("refuses a customer who is not enabled", async () => {
		vi.mocked(findUserRoleAndEmail).mockResolvedValue({
			role: "user",
			email: "otro@example.com",
		});

		await expect(
			assertCanConfirmOrders("user-1", database),
		).rejects.toMatchObject({
			code: "FORBIDDEN",
			message: expect.stringContaining("etapa de prueba"),
		});
	});

	it("lets an admin through", async () => {
		vi.mocked(findUserRoleAndEmail).mockResolvedValue({
			role: "admin",
			email: "admin@example.com",
		});

		await expect(
			assertCanConfirmOrders("user-1", database),
		).resolves.toBeUndefined();
	});
});
