import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("./legal-document.data", () => ({
	activateLegalDocument: vi.fn(),
	createLegalDocumentDraft: vi.fn(),
	deactivateLegalDocuments: vi.fn(),
	findLatestLegalDocument: vi.fn(),
	findLegalDocumentById: vi.fn(),
	listLegalDocumentVersions: vi.fn(),
	updateLegalDocumentBody: vi.fn(),
}));

import { AdminCrudError } from "./_base/admin-crud.errors";
import {
	activateLegalDocument,
	createLegalDocumentDraft,
	deactivateLegalDocuments,
	findLatestLegalDocument,
	findLegalDocumentById,
	updateLegalDocumentBody,
} from "./legal-document.data";
import { createDraft, publish, saveDraft } from "./legal-document.service";

const actor = { id: "admin-1", name: "Admin", role: "superadmin" as const };
const auditLogCreate = vi.fn();
const tx = { auditLog: { create: auditLogCreate } };
const database = {
	$transaction: (run: (client: typeof tx) => unknown) => run(tx),
} as never;

function version(overrides: Record<string, unknown> = {}) {
	return {
		id: 1,
		kind: "terms" as const,
		version: 1,
		body: "Cierran {cierre}.",
		active: true,
		publishedAt: new Date("2026-12-11T12:00:00.000Z"),
		createdAt: new Date("2026-12-11T12:00:00.000Z"),
		updatedAt: new Date("2026-12-11T12:00:00.000Z"),
		createdBy: null,
		...overrides,
	};
}

beforeEach(() => {
	vi.clearAllMocks();
});

describe("createDraft", () => {
	it("starts the next version from the newest text", async () => {
		vi.mocked(findLatestLegalDocument).mockResolvedValue(version());
		vi.mocked(createLegalDocumentDraft).mockResolvedValue(
			version({
				id: 2,
				version: 2,
				active: false,
				publishedAt: null,
				createdBy: { name: "Admin" },
			}),
		);

		const draft = await createDraft("terms", actor, database);

		expect(createLegalDocumentDraft).toHaveBeenCalledWith(tx, {
			kind: "terms",
			version: 2,
			body: "Cierran {cierre}.",
			createdById: "admin-1",
		});
		expect(draft).toMatchObject({ version: 2, createdByName: "Admin" });
		expect(auditLogCreate).toHaveBeenCalledOnce();
	});

	it("refuses a second draft of the same kind", async () => {
		vi.mocked(findLatestLegalDocument).mockResolvedValue(
			version({ version: 2, active: false, publishedAt: null }),
		);

		await expect(createDraft("terms", actor, database)).rejects.toMatchObject({
			code: "CONFLICT",
		});
		expect(createLegalDocumentDraft).not.toHaveBeenCalled();
	});
});

describe("saveDraft", () => {
	it("rejects names that are not placeholders before touching the row", async () => {
		await expect(
			saveDraft(
				{ id: 2, body: "Cierran {cierre} en {plazo}." },
				actor,
				database,
			),
		).rejects.toThrow("{plazo}");
		expect(findLegalDocumentById).not.toHaveBeenCalled();
	});

	it("refuses to edit a published version", async () => {
		vi.mocked(findLegalDocumentById).mockResolvedValue(version());

		await expect(
			saveDraft({ id: 1, body: "Otro texto" }, actor, database),
		).rejects.toMatchObject({ code: "CONFLICT" });
		expect(updateLegalDocumentBody).not.toHaveBeenCalled();
	});

	it("saves a draft and logs the change", async () => {
		const draft = version({
			id: 2,
			version: 2,
			active: false,
			publishedAt: null,
		});
		vi.mocked(findLegalDocumentById).mockResolvedValue(draft);
		vi.mocked(updateLegalDocumentBody).mockResolvedValue({
			...draft,
			body: "Nuevo {plazo_entrega}",
		});

		const saved = await saveDraft(
			{ id: 2, body: "Nuevo {plazo_entrega}" },
			actor,
			database,
		);

		expect(saved.body).toBe("Nuevo {plazo_entrega}");
		expect(auditLogCreate).toHaveBeenCalledOnce();
	});
});

describe("publish", () => {
	const now = new Date("2026-12-12T15:00:00.000Z");

	it("retires the active version and activates the draft", async () => {
		const draft = version({
			id: 2,
			version: 2,
			active: false,
			publishedAt: null,
		});
		vi.mocked(findLegalDocumentById).mockResolvedValue(draft);
		vi.mocked(activateLegalDocument).mockResolvedValue({
			...draft,
			active: true,
			publishedAt: now,
		});

		const published = await publish(2, actor, database, now);

		expect(deactivateLegalDocuments).toHaveBeenCalledWith(tx, "terms");
		expect(activateLegalDocument).toHaveBeenCalledWith(tx, 2, now);
		expect(
			vi.mocked(deactivateLegalDocuments).mock.invocationCallOrder[0],
		).toBeLessThan(
			vi.mocked(activateLegalDocument).mock.invocationCallOrder[0] ?? 0,
		);
		expect(published).toMatchObject({ active: true, publishedAt: now });
	});

	it("refuses a version that is already published", async () => {
		vi.mocked(findLegalDocumentById).mockResolvedValue(version());

		await expect(publish(1, actor, database, now)).rejects.toBeInstanceOf(
			AdminCrudError,
		);
		expect(deactivateLegalDocuments).not.toHaveBeenCalled();
	});

	it("refuses an empty draft", async () => {
		vi.mocked(findLegalDocumentById).mockResolvedValue(
			version({
				id: 2,
				version: 2,
				active: false,
				publishedAt: null,
				body: "  ",
			}),
		);

		await expect(publish(2, actor, database, now)).rejects.toMatchObject({
			code: "BAD_REQUEST",
		});
	});
});
