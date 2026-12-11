"use client";

import { Button } from "~/components/ui/button";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "~/components/ui/tooltip";
import {
	type CommandPresentation,
	familyOutlineVariant,
} from "~/features/admin/crud/_lib/command-presentation";

/**
 * One command button rendered straight from the server's `availableActions`. The
 * UI never re-derives a ladder rule — duplicating them is exactly the dual-truth
 * problem the shared transition module exists to end.
 */
export function CrudAvailableAction({
	label,
	enabled,
	reason,
	destructive,
	presentation,
	size,
	onClick,
}: {
	label: string;
	enabled: boolean;
	reason?: string;
	destructive?: boolean;
	/** The command's fixed icon and family; wins over `destructive`. */
	presentation?: CommandPresentation;
	size?: "sm" | "default";
	onClick: () => void;
}) {
	const Icon = presentation?.icon;
	const variant = presentation
		? familyOutlineVariant[presentation.family]
		: destructive
			? "destructive"
			: "outline";
	const content = (
		<>
			{Icon ? <Icon aria-hidden data-icon="inline-start" /> : null}
			{label}
		</>
	);

	if (enabled) {
		return (
			<Button onClick={onClick} size={size} type="button" variant={variant}>
				{content}
			</Button>
		);
	}

	return (
		<Tooltip>
			<TooltipTrigger asChild>
				{/* `aria-disabled` rather than `disabled`: the control has to stay
				    hoverable and focusable for the tooltip to explain itself. */}
				<Button
					aria-disabled
					className="opacity-50"
					onClick={(event) => event.preventDefault()}
					size={size}
					type="button"
					variant={variant}
				>
					{content}
				</Button>
			</TooltipTrigger>
			<TooltipContent>{reason ?? "Acción no disponible"}</TooltipContent>
		</Tooltip>
	);
}
