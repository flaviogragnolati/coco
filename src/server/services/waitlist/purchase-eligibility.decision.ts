import type { UserRole } from "~/shared/common/admin-crud/user.types";

export { TRIAL_STAGE_REFUSAL } from "~/shared/common/trial-stage";

/**
 * Who may confirm an order. With the trial stage off, everyone; admins
 * always; otherwise only a session whose email, lowercased, is enabled.
 */
export function canConfirmOrders(input: {
	trialEnabled: boolean;
	role: UserRole;
	email: string;
	enabledEmails: ReadonlySet<string>;
}): boolean {
	if (!input.trialEnabled) return true;
	if (input.role === "admin" || input.role === "superadmin") return true;
	return input.enabledEmails.has(input.email.trim().toLowerCase());
}
