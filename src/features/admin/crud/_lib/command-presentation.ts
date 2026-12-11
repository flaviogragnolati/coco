import type { VariantProps } from "class-variance-authority";
import {
	BanknoteIcon,
	CheckCheckIcon,
	CircleCheckIcon,
	CircleXIcon,
	type LucideIcon,
	PlusIcon,
} from "lucide-react";
import type { buttonVariants } from "~/components/ui/button";

/**
 * What a command does to its record, which is what its colour says:
 * `advance` moves it down the normal path, `remedy` brings it back to the path,
 * `exception` takes it off, `destructive` cancels or writes off, and `neutral`
 * reorganises without changing the stage.
 *
 * Presentation only. Whether a command is reachable and which one is the next
 * step are decided by the transition matrices and the next-step priority.
 */
export type CommandFamily =
	| "advance"
	| "remedy"
	| "exception"
	| "destructive"
	| "neutral";

export type CommandPresentation = { icon: LucideIcon; family: CommandFamily };

/** A server-declared action dressed for display: what a button or a menu entry needs. */
export type PresentedAction<TKey extends string = string> = {
	key: TKey;
	label: string;
	presentation: CommandPresentation;
	enabled: boolean;
	reason?: string;
};

export function presentAction<TKey extends string>(
	entry: { action: TKey; enabled: boolean; reason?: string },
	labels: Record<TKey, string>,
	presentations: Record<TKey, CommandPresentation>,
): PresentedAction<TKey> {
	return {
		key: entry.action,
		label: labels[entry.action],
		presentation: presentations[entry.action],
		enabled: entry.enabled,
		reason: entry.reason,
	};
}

/** Dresses a next-step split with an entity's labels, icons and families. */
export function presentSplit<TKey extends string>(
	split: {
		nextStep: { action: TKey; enabled: boolean; reason?: string } | null;
		others: { action: TKey; enabled: boolean; reason?: string }[];
	},
	labels: Record<TKey, string>,
	presentations: Record<TKey, CommandPresentation>,
) {
	return {
		nextStep: split.nextStep
			? presentAction(split.nextStep, labels, presentations)
			: null,
		others: split.others.map((entry) =>
			presentAction(entry, labels, presentations),
		),
	};
}

type ButtonVariant = NonNullable<
	VariantProps<typeof buttonVariants>["variant"]
>;

/** A command as a record's next step: the only filled button on the record. */
export const familyButtonVariant: Record<CommandFamily, ButtonVariant> = {
	advance: "default",
	remedy: "remedy",
	exception: "outline-warning",
	destructive: "outline-destructive",
	neutral: "outline",
};

/** The same command among the other actions: outlined, so nothing competes with the next step. */
export const familyOutlineVariant: Record<CommandFamily, ButtonVariant> = {
	...familyButtonVariant,
	advance: "outline",
	remedy: "outline",
};

/** Tints a menu entry with its family, where a button variant does not apply. */
export const familyTextClass: Record<CommandFamily, string> = {
	advance: "",
	remedy: "text-highlight-foreground dark:text-foreground",
	exception: "text-warning-foreground dark:text-foreground",
	destructive: "text-destructive",
	neutral: "",
};

export type PaymentActionKey = "verify" | "settle" | "reject";

export const paymentActionLabelMap: Record<PaymentActionKey, string> = {
	verify: "Verificar",
	settle: "Acreditar",
	reject: "Rechazar",
};

export const paymentActionPresentation: Record<
	PaymentActionKey,
	CommandPresentation
> = {
	verify: { icon: CircleCheckIcon, family: "advance" },
	settle: { icon: BanknoteIcon, family: "advance" },
	reject: { icon: CircleXIcon, family: "destructive" },
};

export const rollOverActionLabelMap = { resolve: "Resolver" } as const;

export const rollOverActionPresentation: Record<
	keyof typeof rollOverActionLabelMap,
	CommandPresentation
> = {
	resolve: { icon: CheckCheckIcon, family: "remedy" },
};

export type CreateActionKey = "operation" | "endUserShipment";

export const createActionLabelMap: Record<CreateActionKey, string> = {
	operation: "Nueva operación",
	endUserShipment: "Armar envío",
};

/** Creating always reads as a plus, whatever it creates. */
export const createActionPresentation: Record<
	CreateActionKey,
	CommandPresentation
> = {
	operation: { icon: PlusIcon, family: "advance" },
	endUserShipment: { icon: PlusIcon, family: "advance" },
};
