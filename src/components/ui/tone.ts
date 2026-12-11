export type Tone =
	| "neutral"
	| "brand"
	| "success"
	| "warning"
	| "info"
	| "destructive"
	| "highlight";

/**
 * The one mapping from a tone to its classes. `soft` is a tinted background,
 * `border` the matching outline, `text` a foreground that stays readable on
 * `soft`, and `icon` the saturated accent for a glyph or a dot.
 */
export const toneClasses: Record<
	Tone,
	{ soft: string; border: string; text: string; icon: string }
> = {
	neutral: {
		soft: "bg-muted",
		border: "border-border",
		text: "text-foreground",
		icon: "text-muted-foreground",
	},
	brand: {
		soft: "bg-brand-soft",
		border: "border-primary/30",
		text: "text-brand-soft-foreground",
		icon: "text-brand-soft-foreground",
	},
	success: {
		soft: "bg-success/10 dark:bg-success/20",
		border: "border-success/40",
		text: "text-foreground",
		icon: "text-success",
	},
	warning: {
		soft: "bg-warning/10 dark:bg-warning/20",
		border: "border-warning/40",
		text: "text-warning-foreground dark:text-foreground",
		icon: "text-warning",
	},
	info: {
		soft: "bg-info/10 dark:bg-info/20",
		border: "border-info/40",
		text: "text-foreground",
		icon: "text-info",
	},
	destructive: {
		soft: "bg-destructive/10 dark:bg-destructive/20",
		border: "border-destructive/40",
		text: "text-destructive",
		icon: "text-destructive",
	},
	highlight: {
		soft: "bg-highlight/15 dark:bg-highlight/25",
		border: "border-highlight/50",
		text: "text-highlight-foreground dark:text-foreground",
		icon: "text-highlight",
	},
};
