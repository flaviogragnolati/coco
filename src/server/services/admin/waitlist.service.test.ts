import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("./waitlist.data", () => ({
	createWaitlistEntry: vi.fn(),
	findWaitlistEntryById: vi.fn(),
	findWaitlistEntryIdByEmail: vi.fn(),
	listWaitlistEntries: vi.fn(),
	readTrialStageEnabled: vi.fn(),
	setWaitlistEntryEnabled: vi.fn(),
	updateWaitlistEntryEmail: vi.fn(),
	upsertTrialStageEnabled: vi.fn(),
}));

import {
	createWaitlistEntry,
	findWaitlistEntryById,
	findWaitlistEntryIdByEmail,
	setWaitlistEntryEnabled,
	updateWaitlistEntryEmail,
} from "./waitlist.data";
import { add, setEnabled, updateEmail } from "./waitlist.service";

const actor = { id: "admin-1", name: "Admin", role: "admin" as const };
const auditLogCreate = vi.fn();
const tx = { auditLog: { create: auditLogCreate } };
const database = {
	$transaction: (run: (client: typeof tx) => unknown) => run(tx),
} as never;
const record = {
	id: 1,
	name: "Ana",
	email: "ana@example.com",
	whatsapp: null,
	enabledAt: null as Date | null,
	createdAt: new Date("2026-12-10T15:00:00.000Z"),
	enabledBy: null as { name: string } | null,
};

beforeEach(() => {
	vi.clearAllMocks();
	vi.mocked(findWaitlistEntryIdByEmail).mockResolvedValue(null);
});

describe("setEnabled", () => {
	it("enables with the date and the admin, audited without personal data", async () => {
		const now = new Date("2026-12-11T15:00:00.000Z");
		vi.mocked(findWaitlistEntryById).mockResolvedValue(record);
		vi.mocked(setWaitlistEntryEnabled).mockResolvedValue({
			...record,
			enabledAt: now,
			enabledBy: { name: "Admin" },
		});

		const entry = await setEnabled(
			{ id: 1, enabled: true },
			actor,
			database,
			now,
		);

		expect(setWaitlistEntryEnabled).toHaveBeenCalledWith(tx, 1, {
			at: now,
			byId: "admin-1",
		});
		expect(entry.enabledByName).toBe("Admin");
		const audit = JSON.stringify(auditLogCreate.mock.calls[0]?.[0]);
		expect(audit).not.toContain("ana@example.com");
	});

	it("enabling twice keeps the first enablement", async () => {
		vi.mocked(findWaitlistEntryById).mockResolvedValue({
			...record,
			enabledAt: new Date("2026-12-01T15:00:00.000Z"),
		});

		await setEnabled({ id: 1, enabled: true }, actor, database);

		expect(setWaitlistEntryEnabled).not.toHaveBeenCalled();
		expect(auditLogCreate).not.toHaveBeenCalled();
	});
});

describe("updateEmail and add", () => {
	it("refuses an email another entry has", async () => {
		vi.mocked(findWaitlistEntryById).mockResolvedValue(record);
		vi.mocked(findWaitlistEntryIdByEmail).mockResolvedValue({ id: 2 });

		await expect(
			updateEmail({ id: 1, email: "beto@example.com" }, actor, database),
		).rejects.toMatchObject({ code: "CONFLICT" });
		expect(updateWaitlistEntryEmail).not.toHaveBeenCalled();
	});

	it("adds by hand and refuses a repeated email", async () => {
		vi.mocked(createWaitlistEntry).mockResolvedValue(record);
		await add(
			{ name: "Ana", email: "ana@example.com", whatsapp: null },
			actor,
			database,
		);
		expect(createWaitlistEntry).toHaveBeenCalledOnce();

		vi.mocked(findWaitlistEntryIdByEmail).mockResolvedValue({ id: 1 });
		await expect(
			add(
				{ name: "Ana", email: "ana@example.com", whatsapp: null },
				actor,
				database,
			),
		).rejects.toMatchObject({ code: "CONFLICT" });
	});
});
