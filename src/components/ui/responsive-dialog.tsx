"use client";

import * as React from "react";

import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogTitle,
} from "~/components/ui/dialog";
import {
	Sheet,
	SheetContent,
	SheetDescription,
	SheetTitle,
} from "~/components/ui/sheet";
import { useIsMobile } from "~/hooks/use-mobile";
import { cn } from "~/lib/utils";

const ResponsiveDialogContext = React.createContext(false);

/**
 * A dialog on a wide screen and a sheet from the bottom on a phone, behind one
 * API. Either way the header and the footer stay put and only the body scrolls,
 * so the buttons of a long form are always reachable.
 */
function ResponsiveDialog({
	children,
	...props
}: React.ComponentProps<typeof Dialog>) {
	const isMobile = useIsMobile();
	const Root = isMobile ? Sheet : Dialog;

	return (
		<ResponsiveDialogContext.Provider value={isMobile}>
			<Root {...props}>{children}</Root>
		</ResponsiveDialogContext.Provider>
	);
}

function ResponsiveDialogContent({
	className,
	mobileClassName,
	children,
	...props
}: React.ComponentProps<typeof DialogContent> & {
	/** Classes for the bottom sheet, where the dialog's width classes do not apply. */
	mobileClassName?: string;
}) {
	const isMobile = React.useContext(ResponsiveDialogContext);

	if (isMobile) {
		return (
			<SheetContent
				className={cn(
					"h-[calc(100dvh-1.5rem)] max-h-none gap-0 text-sm",
					mobileClassName,
				)}
				side="bottom"
				{...props}
			>
				{children}
			</SheetContent>
		);
	}

	return (
		<DialogContent
			className={cn(
				"flex max-h-[calc(100dvh-2rem)] flex-col gap-0 overflow-hidden p-0",
				className,
			)}
			{...props}
		>
			{children}
		</DialogContent>
	);
}

function ResponsiveDialogHeader({
	className,
	...props
}: React.ComponentProps<"div">) {
	return (
		<div
			className={cn(
				"flex shrink-0 flex-col gap-1.5 px-5 pt-5 pr-14 pb-3 sm:px-6 sm:pt-6",
				className,
			)}
			data-slot="responsive-dialog-header"
			{...props}
		/>
	);
}

function ResponsiveDialogTitle(
	props: React.ComponentProps<typeof DialogTitle>,
) {
	const isMobile = React.useContext(ResponsiveDialogContext);
	return isMobile ? <SheetTitle {...props} /> : <DialogTitle {...props} />;
}

function ResponsiveDialogDescription(
	props: React.ComponentProps<typeof DialogDescription>,
) {
	const isMobile = React.useContext(ResponsiveDialogContext);
	return isMobile ? (
		<SheetDescription {...props} />
	) : (
		<DialogDescription {...props} />
	);
}

function ResponsiveDialogBody({
	className,
	...props
}: React.ComponentProps<"div">) {
	return (
		<div
			className={cn(
				"flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-5 py-3 sm:px-6",
				className,
			)}
			data-slot="responsive-dialog-body"
			{...props}
		/>
	);
}

function ResponsiveDialogFooter({
	className,
	...props
}: React.ComponentProps<"div">) {
	return (
		<div
			className={cn(
				"flex shrink-0 flex-col-reverse gap-2 border-t px-5 py-4 sm:flex-row sm:justify-end sm:px-6",
				className,
			)}
			data-slot="responsive-dialog-footer"
			{...props}
		/>
	);
}

export {
	ResponsiveDialog,
	ResponsiveDialogBody,
	ResponsiveDialogContent,
	ResponsiveDialogDescription,
	ResponsiveDialogFooter,
	ResponsiveDialogHeader,
	ResponsiveDialogTitle,
};
