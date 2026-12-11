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
import { cn } from "~/lib/utils";

export function CrudFormDialogShell({
	open,
	onOpenChange,
	title,
	description,
	children,
	footer,
	contentClassName,
}: {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	title: string;
	description?: string;
	children: ReactNode;
	footer: ReactNode;
	/** Merged onto the default width of the desktop dialog. */
	contentClassName?: string;
}) {
	return (
		<ResponsiveDialog onOpenChange={onOpenChange} open={open}>
			<ResponsiveDialogContent className={cn("sm:max-w-3xl", contentClassName)}>
				<ResponsiveDialogHeader>
					<ResponsiveDialogTitle className="font-semibold text-lg leading-tight">
						{title}
					</ResponsiveDialogTitle>
					{description ? (
						<ResponsiveDialogDescription>
							{description}
						</ResponsiveDialogDescription>
					) : null}
				</ResponsiveDialogHeader>
				<ResponsiveDialogBody className="gap-4">
					{children}
				</ResponsiveDialogBody>
				<ResponsiveDialogFooter>{footer}</ResponsiveDialogFooter>
			</ResponsiveDialogContent>
		</ResponsiveDialog>
	);
}
