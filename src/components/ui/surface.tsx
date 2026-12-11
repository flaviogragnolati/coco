import { cva, type VariantProps } from "class-variance-authority";
import type * as React from "react";

import { type Tone, toneClasses } from "~/components/ui/tone";
import { cn } from "~/lib/utils";

const surfaceVariants = cva("text-card-foreground", {
	variants: {
		variant: {
			flat: "",
			outline: "rounded-xl border bg-card",
			raised:
				"rounded-2xl bg-card shadow-[0_1px_2px_color-mix(in_oklch,var(--foreground)_6%,transparent),0_8px_24px_-16px_color-mix(in_oklch,var(--foreground)_30%,transparent)]",
			tinted: "rounded-2xl border",
		},
		padding: {
			none: "",
			sm: "p-3.5",
			md: "p-4 sm:px-5 sm:pt-4.5 sm:pb-5",
		},
	},
	defaultVariants: {
		variant: "outline",
		padding: "md",
	},
});

/**
 * A plain container with the admin's surface vocabulary. Unlike `Card` it has
 * no built-in header or spacing, so one piece can be a board station, a pending
 * item or a tinted notice.
 */
function Surface({
	className,
	variant = "outline",
	padding = "md",
	tone = "neutral",
	...props
}: React.ComponentProps<"div"> &
	VariantProps<typeof surfaceVariants> & {
		/** Only read by the `tinted` variant. */
		tone?: Tone;
	}) {
	return (
		<div
			className={cn(
				surfaceVariants({ variant, padding }),
				variant === "tinted" &&
					cn(toneClasses[tone].soft, toneClasses[tone].border),
				className,
			)}
			data-slot="surface"
			data-variant={variant}
			{...props}
		/>
	);
}

function SurfaceHeader({ className, ...props }: React.ComponentProps<"div">) {
	return (
		<div
			className={cn("mb-3.5 flex items-center gap-3", className)}
			data-slot="surface-header"
			{...props}
		/>
	);
}

function SurfaceTitle({ className, ...props }: React.ComponentProps<"h2">) {
	return (
		<h2
			className={cn("font-semibold text-base leading-tight", className)}
			data-slot="surface-title"
			{...props}
		/>
	);
}

function SurfaceBody({ className, ...props }: React.ComponentProps<"div">) {
	return (
		<div
			className={cn("flex flex-col gap-3", className)}
			data-slot="surface-body"
			{...props}
		/>
	);
}

export { Surface, SurfaceBody, SurfaceHeader, SurfaceTitle, surfaceVariants };
