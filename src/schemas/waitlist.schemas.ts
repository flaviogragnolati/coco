import { z } from "zod";

export const WAITLIST_LIMITS = {
	name: 120,
	email: 254,
	whatsapp: 40,
} as const;

const PHONE_PATTERN = /^\+?[\d\s()-]+$/;
const MIN_PHONE_DIGITS = 6;

const emptyStringToNull = (value: unknown) => {
	if (typeof value !== "string") return value;
	const trimmed = value.trim();
	return trimmed.length > 0 ? trimmed : null;
};

export const waitlistNameSchema = z
	.string()
	.trim()
	.min(1, "Tu nombre es obligatorio")
	.max(WAITLIST_LIMITS.name, "El nombre es demasiado largo");

/** Stored lowercased: enabling matches the Google session email. */
export const waitlistEmailSchema = z
	.string()
	.trim()
	.toLowerCase()
	.pipe(
		z
			.email("Ingresá un correo válido")
			.max(WAITLIST_LIMITS.email, "El correo es demasiado largo"),
	);

export const waitlistWhatsappSchema = z
	.preprocess(
		emptyStringToNull,
		z
			.string()
			.max(WAITLIST_LIMITS.whatsapp, "El número es demasiado largo")
			.refine(
				(value) =>
					PHONE_PATTERN.test(value) &&
					value.replace(/\D/g, "").length >= MIN_PHONE_DIGITS,
				"Ingresá un número válido",
			)
			.nullable()
			.optional(),
	)
	.transform((value) => value ?? null);

export const waitlistJoinInputSchema = z.object({
	name: waitlistNameSchema,
	email: waitlistEmailSchema,
	whatsapp: waitlistWhatsappSchema,
	/** Honeypot: hidden from people, filled by bots. */
	website: z.string().max(200).optional(),
});

/** What the storefront needs to decide on the invitation and the checkout. */
export const purchaseEligibilitySchema = z.object({
	trialEnabled: z.boolean(),
	canConfirm: z.boolean(),
	/** Whether the session's email is on the waitlist; false without a session. */
	onWaitlist: z.boolean(),
});

export type WaitlistJoinInput = z.output<typeof waitlistJoinInputSchema>;
export type WaitlistJoinFormInput = z.input<typeof waitlistJoinInputSchema>;
export type PurchaseEligibility = z.infer<typeof purchaseEligibilitySchema>;
