import { beforeEach, describe, expect, it, vi } from "vitest";

import { createCallerFactory } from "~/server/api/trpc";
import { waitlistAdminRouter } from "./waitlist.router";

vi.mock("server-only", () => ({}));
vi.mock("~/server/better-auth", () => ({ auth: { api: {} } }));
vi.mock("~/server/db", () => ({ db: {} }));
vi.mock("~/server/services/admin/waitlist.service", () => ({
	overview: vi.fn(async () => ({ trialEnabled: false, entries: [] })),
	setTrialStage: vi.fn(async (enabled: boolean) => ({ enabled })),
	setEnabled: vi.fn(),
	updateEmail: vi.fn(),
	add: vi.fn(),
}));

import * as waitlistService from "~/server/services/admin/waitlist.service";

const caller = createCallerFactory(waitlistAdminRouter);

function session(role?: "admin" | "superadmin" | "user", active = true) {
	return caller({
		db: {},
		headers: new Headers(),
		session: role
			? { user: { id: "u-1", name: "A", role, active, deleted: false } }
			: null,
	} as never);
}

beforeEach(() => vi.clearAllMocks());

describe("permisos de la primera etapa", () => {
	it.each([
		[undefined, "UNAUTHORIZED"],
		["user", "FORBIDDEN"],
	] as const)("no deja leer ni cambiar la lista a %s", async (role, code) => {
		const api = session(role);
		await Promise.all([
			expect(api.overview()).rejects.toMatchObject({ code }),
			expect(api.setEnabled({ id: 1, enabled: true })).rejects.toMatchObject({
				code,
			}),
			expect(
				api.add({ name: "Ana", email: "ana@example.com", whatsapp: null }),
			).rejects.toMatchObject({ code }),
			expect(api.setTrialStage({ enabled: true })).rejects.toMatchObject({
				code,
			}),
		]);
		expect(waitlistService.overview).not.toHaveBeenCalled();
	});

	it("un admin lee la lista pero no prende la etapa", async () => {
		const api = session("admin");

		await expect(api.overview()).resolves.toEqual({
			trialEnabled: false,
			entries: [],
		});
		await expect(api.setTrialStage({ enabled: true })).rejects.toMatchObject({
			code: "FORBIDDEN",
		});
		expect(waitlistService.setTrialStage).not.toHaveBeenCalled();
	});

	it("un superadmin prende la etapa", async () => {
		await expect(
			session("superadmin").setTrialStage({ enabled: true }),
		).resolves.toEqual({ enabled: true });
	});

	it("guarda el correo editado en minúsculas", async () => {
		vi.mocked(waitlistService.updateEmail).mockResolvedValue({
			id: 1,
			name: "Ana",
			email: "ana@example.com",
			whatsapp: null,
			enabledAt: null,
			enabledByName: null,
			createdAt: new Date(),
		});

		await session("admin").updateEmail({ id: 1, email: " Ana@Example.com " });

		expect(vi.mocked(waitlistService.updateEmail).mock.calls[0]?.[0]).toEqual({
			id: 1,
			email: "ana@example.com",
		});
	});
});
