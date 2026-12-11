import { describe, expect, it } from "vitest";

import { canConfirmOrders } from "./purchase-eligibility.decision";

const enabled = new Set(["ana@example.com"]);

describe("canConfirmOrders", () => {
	it.each([
		{
			trialEnabled: false,
			role: "user",
			email: "otro@example.com",
			expected: true,
		},
		{
			trialEnabled: false,
			role: "user",
			email: "ana@example.com",
			expected: true,
		},
		{
			trialEnabled: true,
			role: "admin",
			email: "otro@example.com",
			expected: true,
		},
		{
			trialEnabled: true,
			role: "superadmin",
			email: "otro@example.com",
			expected: true,
		},
		{
			trialEnabled: true,
			role: "user",
			email: "ana@example.com",
			expected: true,
		},
		{
			trialEnabled: true,
			role: "user",
			email: " Ana@Example.com ",
			expected: true,
		},
		{
			trialEnabled: true,
			role: "user",
			email: "otro@example.com",
			expected: false,
		},
	] as const)("trial $trialEnabled, $role, $email → $expected", ({
		expected,
		...input
	}) => {
		expect(canConfirmOrders({ ...input, enabledEmails: enabled })).toBe(
			expected,
		);
	});

	it("refuses everyone but admins while nobody is enabled", () => {
		expect(
			canConfirmOrders({
				trialEnabled: true,
				role: "user",
				email: "ana@example.com",
				enabledEmails: new Set(),
			}),
		).toBe(false);
	});
});
