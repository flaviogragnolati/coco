"use client";

import { MoreHorizontalIcon } from "lucide-react";

import { Button } from "~/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSub,
	DropdownMenuSubContent,
	DropdownMenuSubTrigger,
	DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "~/components/ui/tooltip";
import {
	familyButtonVariant,
	familyTextClass,
	type PresentedAction,
} from "~/features/admin/crud/_lib/command-presentation";
import { cn } from "~/lib/utils";

/**
 * A record's next step: the one filled button on it, coloured by the command's
 * family. Which command that is comes from the server; this only draws it.
 */
export function NextStepButton({
	action,
	onRun,
	size = "default",
	className,
}: {
	action: PresentedAction;
	onRun: () => void;
	size?: "sm" | "default";
	className?: string;
}) {
	const Icon = action.presentation.icon;
	const variant = familyButtonVariant[action.presentation.family];
	const content = (
		<>
			<Icon aria-hidden data-icon="inline-start" />
			{action.label}
		</>
	);

	if (action.enabled) {
		return (
			<Button
				className={className}
				onClick={(event) => {
					// The button often sits inside a clickable row.
					event.stopPropagation();
					onRun();
				}}
				size={size}
				type="button"
				variant={variant}
			>
				{content}
			</Button>
		);
	}

	return (
		<Tooltip>
			<TooltipTrigger asChild>
				{/* `aria-disabled`, not `disabled`: it has to stay focusable for
				    the tooltip to explain itself. */}
				<Button
					aria-disabled
					className={cn("opacity-50", className)}
					onClick={(event) => {
						event.stopPropagation();
						event.preventDefault();
					}}
					size={size}
					type="button"
					variant={variant}
				>
					{content}
				</Button>
			</TooltipTrigger>
			<TooltipContent>{action.reason ?? "Acción no disponible"}</TooltipContent>
		</Tooltip>
	);
}

/**
 * Everything a record can do besides its next step. Reachable commands come
 * first; the unreachable ones fold away, each with the server's reason.
 */
export function OtherActionsMenu({
	actions,
	onSelect,
	size = "default",
	className,
}: {
	actions: PresentedAction[];
	onSelect: (key: string) => void;
	size?: "sm" | "default";
	className?: string;
}) {
	if (actions.length === 0) return null;

	const enabled = actions.filter((action) => action.enabled);
	const disabled = actions.filter((action) => !action.enabled);

	return (
		<DropdownMenu>
			<DropdownMenuTrigger asChild>
				<Button
					aria-label="Otras acciones"
					className={className}
					onClick={(event) => event.stopPropagation()}
					size={size === "sm" ? "icon-sm" : "icon"}
					type="button"
					variant="outline"
				>
					<MoreHorizontalIcon aria-hidden />
				</Button>
			</DropdownMenuTrigger>
			<DropdownMenuContent
				align="end"
				className="min-w-52"
				onClick={(event) => event.stopPropagation()}
			>
				{enabled.map((action) => {
					const Icon = action.presentation.icon;

					return (
						<DropdownMenuItem
							className={familyTextClass[action.presentation.family]}
							key={action.key}
							onSelect={() => onSelect(action.key)}
						>
							<Icon aria-hidden className="text-current" />
							{action.label}
						</DropdownMenuItem>
					);
				})}
				{disabled.length > 0 ? (
					<DropdownMenuSub>
						<DropdownMenuSubTrigger className="text-muted-foreground">
							No disponibles ({disabled.length})
						</DropdownMenuSubTrigger>
						<DropdownMenuSubContent className="max-w-72">
							{disabled.map((action) => (
								<div
									className="flex flex-col gap-0.5 px-2 py-1.5 text-sm"
									key={action.key}
								>
									<span className="text-muted-foreground">{action.label}</span>
									<span className="text-muted-foreground text-xs">
										{action.reason ?? "Acción no disponible"}
									</span>
								</div>
							))}
						</DropdownMenuSubContent>
					</DropdownMenuSub>
				) : null}
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
