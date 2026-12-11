"use client";

import type { ReactNode } from "react";

import {
	ResponsiveDialog,
	ResponsiveDialogBody,
	ResponsiveDialogContent,
	ResponsiveDialogDescription,
	ResponsiveDialogFooter,
	ResponsiveDialogHeader,
	ResponsiveDialogTitle,
} from "~/components/ui/responsive-dialog";
import {
	Sheet,
	SheetContent,
	SheetDescription,
	SheetTitle,
} from "~/components/ui/sheet";
import {
	CrudErrorState,
	CrudLoadingState,
} from "~/features/admin/crud/_components/crud-state";
import {
	type AdminEntity,
	entityIcon,
	entityLabel,
} from "~/features/admin/shell/entity-icons";
import { useIsMobile } from "~/hooks/use-mobile";
import { cn } from "~/lib/utils";

const titleClass = "font-semibold text-xl leading-tight";

/**
 * Frame shared by the read-oriented detail dialogs: what kind of record it is
 * (`entity` or `eyebrow`), which one (`title`), its state (`status`) and then
 * the body. Loading and error are handled here so a dialog only describes its
 * content.
 *
 * `surface="sheet"` docks the detail to the right edge, so the list or board
 * behind it stays in view; on a phone both surfaces rise from the bottom.
 */
export function CrudDetailDialogShell({
	open,
	onOpenChange,
	surface = "dialog",
	entity,
	eyebrow,
	title,
	description,
	status,
	isLoading,
	errorMessage,
	children,
	footer,
	contentClassName,
}: {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	surface?: "dialog" | "sheet";
	/** Names the record kind with its icon; replaces `eyebrow`. */
	entity?: AdminEntity;
	/** Record kind, e.g. "Lote", for a record that is not an `AdminEntity`. */
	eyebrow?: string;
	title: ReactNode;
	description?: ReactNode;
	/** Status chips shown next to the title. */
	status?: ReactNode;
	isLoading?: boolean;
	errorMessage?: string;
	/** Rendered only once loading finished without an error. */
	children: ReactNode;
	footer?: ReactNode;
	/** Merged onto the default width of the desktop dialog; a sheet ignores it. */
	contentClassName?: string;
}) {
	const isMobile = useIsMobile();
	const isSheet = surface === "sheet";
	const Title = isSheet ? SheetTitle : ResponsiveDialogTitle;
	const Description = isSheet ? SheetDescription : ResponsiveDialogDescription;
	const EntityIcon = entity ? entityIcon[entity] : null;

	const content = (
		<>
			<ResponsiveDialogHeader className="gap-2">
				<span className="flex items-center gap-1.5 font-semibold text-highlight text-xs uppercase tracking-wide">
					{EntityIcon ? <EntityIcon aria-hidden className="size-3.5" /> : null}
					{entity ? entityLabel[entity] : eyebrow}
				</span>
				<div className="flex flex-wrap items-center gap-x-3 gap-y-2">
					<Title className={cn(titleClass, entity && "font-mono")}>
						{title}
					</Title>
					{status}
				</div>
				{description ? <Description>{description}</Description> : null}
			</ResponsiveDialogHeader>

			<ResponsiveDialogBody className="gap-4 pb-5">
				{isLoading ? <CrudLoadingState rows={4} /> : null}
				{!isLoading && errorMessage ? (
					<CrudErrorState message={errorMessage} />
				) : null}
				{!isLoading && !errorMessage ? children : null}
			</ResponsiveDialogBody>

			{footer ? (
				<ResponsiveDialogFooter className="sm:flex-wrap">
					{footer}
				</ResponsiveDialogFooter>
			) : null}
		</>
	);

	if (isSheet) {
		return (
			<Sheet onOpenChange={onOpenChange} open={open}>
				<SheetContent
					className={cn(
						"gap-0 text-sm",
						isMobile
							? "h-dvh max-h-none rounded-t-none"
							: "max-w-none rounded-l-none sm:w-[520px]",
					)}
					side={isMobile ? "bottom" : "right"}
				>
					{content}
				</SheetContent>
			</Sheet>
		);
	}

	return (
		<ResponsiveDialog onOpenChange={onOpenChange} open={open}>
			<ResponsiveDialogContent className={cn("sm:max-w-5xl", contentClassName)}>
				{content}
			</ResponsiveDialogContent>
		</ResponsiveDialog>
	);
}
