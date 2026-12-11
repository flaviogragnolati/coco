import { describe, expect, it } from "vitest";

import {
	buildWaitlistCsv,
	toWhatsappNumber,
	whatsappHref,
} from "./waitlist-export";

const entry = {
	id: 1,
	name: 'Ana "la vecina", Pérez',
	email: "ana@example.com",
	whatsapp: "2901 15-123456",
	enabledAt: new Date("2026-12-11T15:00:00.000Z"),
	enabledByName: "Admin",
	createdAt: new Date("2026-12-10T15:00:00.000Z"),
};

describe("buildWaitlistCsv", () => {
	it("writes the header and escapes quotes and commas", () => {
		const csv = buildWaitlistCsv([
			entry,
			{ ...entry, id: 2, name: "Beto", whatsapp: null, enabledAt: null },
		]);
		const lines = csv.split("\r\n");

		expect(lines[0]).toBe(
			"Fecha,Nombre,Correo,WhatsApp,Habilitada,Fecha de habilitación",
		);
		expect(lines[1]).toContain('"Ana ""la vecina"", Pérez"');
		expect(lines[1]).toContain(",Sí,");
		expect(lines[2]).toMatch(/,Beto,ana@example\.com,,No,$/);
	});

	it("quotes a line break inside a field", () => {
		const csv = buildWaitlistCsv([{ ...entry, name: "Ana\nPérez" }]);
		expect(csv).toContain('"Ana\nPérez"');
	});
});

describe("toWhatsappNumber", () => {
	it.each([
		["+54 9 2901 123456", "5492901123456"],
		["2901 123456", "5492901123456"],
		["02901 123456", "5492901123456"],
		["5492901123456", "5492901123456"],
		["abc", null],
		["123", null],
		[null, null],
	])("%s → %s", (raw, expected) => {
		expect(toWhatsappNumber(raw)).toBe(expected);
	});
});

describe("whatsappHref", () => {
	it("carries a message for an enabled entry, encoded", () => {
		const href = whatsappHref({ ...entry, whatsapp: "+54 9 2901 123456" });
		expect(href).toMatch(/^https:\/\/wa\.me\/5492901123456\?text=/);
		expect(decodeURIComponent(href?.split("text=")[1] ?? "")).toContain(
			"quedaste en el primer grupo",
		);
	});

	it("is null without a usable number", () => {
		expect(whatsappHref({ ...entry, whatsapp: "no tengo" })).toBeNull();
	});
});
