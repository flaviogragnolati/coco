import { expect, test, vi } from "vitest";

vi.mock("server-only", () => ({}));

const { decideOperationWindow } = await import("./operation-window");

// Wednesday 09/12/2026 12:00 in Argentina.
const lastClosing = new Date("2026-12-09T15:00:00.000Z");

test("a late transfer paid on 01/12 opens the window on 01/12", () => {
	const late = new Date("2026-12-01T13:20:00.000Z");

	expect(
		decideOperationWindow({ lastClosing, oldestPendingPaymentAt: late }),
	).toEqual({ from: late, to: lastClosing });
});

test("without pending demand the window is the last closing week", () => {
	expect(
		decideOperationWindow({ lastClosing, oldestPendingPaymentAt: null }),
	).toEqual({
		from: new Date("2026-12-02T15:00:00.000Z"),
		to: lastClosing,
	});
});
