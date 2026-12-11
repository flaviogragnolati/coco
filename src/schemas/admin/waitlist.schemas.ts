import { z } from "zod";

import {
	waitlistEmailSchema,
	waitlistNameSchema,
	waitlistWhatsappSchema,
} from "~/schemas/waitlist.schemas";

/** The first group's size; the panel counts against it without blocking. */
export const TRIAL_STAGE_SEATS = 30;

export const waitlistEntryAdminSchema = z.object({
	id: z.number().int().positive(),
	name: z.string(),
	email: z.string(),
	whatsapp: z.string().nullable(),
	enabledAt: z.date().nullable(),
	enabledByName: z.string().nullable(),
	createdAt: z.date(),
});

export const waitlistOverviewSchema = z.object({
	trialEnabled: z.boolean(),
	entries: z.array(waitlistEntryAdminSchema),
});

const entryIdSchema = z.number().int().positive();

export const waitlistSetEnabledInputSchema = z.object({
	id: entryIdSchema,
	enabled: z.boolean(),
});

export const waitlistUpdateEmailInputSchema = z.object({
	id: entryIdSchema,
	email: waitlistEmailSchema,
});

export const waitlistAddInputSchema = z.object({
	name: waitlistNameSchema,
	email: waitlistEmailSchema,
	whatsapp: waitlistWhatsappSchema,
});

export const trialStageSetInputSchema = z.object({ enabled: z.boolean() });

export type WaitlistEntryAdmin = z.infer<typeof waitlistEntryAdminSchema>;
export type WaitlistAddInput = z.output<typeof waitlistAddInputSchema>;
