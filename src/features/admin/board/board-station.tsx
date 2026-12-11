import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { Badge } from "~/components/ui/badge";
import {
	Surface,
	SurfaceBody,
	SurfaceHeader,
	SurfaceTitle,
} from "~/components/ui/surface";
import { toneClasses } from "~/components/ui/tone";
import { cn } from "~/lib/utils";

/**
 * One stop of the fulfilment path on the board. `overflow` is how many pending
 * items the server left out of the station; they stay reachable through
 * `viewAllHref`.
 */
export function BoardStation({
	index,
	icon: Icon,
	title,
	description,
	count,
	viewAllHref,
	overflow = 0,
	tone = "brand",
	children,
}: {
	index?: number;
	icon: LucideIcon;
	title: string;
	description: string;
	count: number;
	viewAllHref?: string;
	overflow?: number;
	tone?: "brand" | "destructive";
	children: ReactNode;
}) {
	return (
		<Surface
			aria-label={title}
			className={cn(
				tone === "destructive" &&
					"bg-[color-mix(in_oklch,var(--destructive)_5%,var(--card))] ring-1 ring-destructive/25 ring-inset",
			)}
			role="region"
			variant="raised"
		>
			<SurfaceHeader>
				<span
					className={cn(
						"grid size-9 shrink-0 place-items-center rounded-full",
						toneClasses[tone].soft,
						toneClasses[tone].icon,
					)}
				>
					<Icon aria-hidden className="size-4" />
				</span>
				<div className="min-w-0 flex-1">
					<SurfaceTitle>
						{index ? `${index}. ` : ""}
						{title}
					</SurfaceTitle>
					<p className="hidden text-[0.8125rem] text-muted-foreground sm:block">
						{description}
					</p>
				</div>
				<Badge variant={count > 0 ? "secondary" : "outline"}>{count}</Badge>
				{viewAllHref ? (
					<Link
						className="shrink-0 rounded-md font-medium text-[0.8125rem] text-muted-foreground underline-offset-4 outline-none hover:text-foreground hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50"
						href={viewAllHref}
					>
						Ver todos
					</Link>
				) : null}
			</SurfaceHeader>
			<SurfaceBody>
				{children}
				{overflow > 0 ? (
					<p className="text-muted-foreground text-xs">
						{overflow === 1
							? "Hay 1 pendiente más que no entra en el tablero."
							: `Hay ${overflow} pendientes más que no entran en el tablero.`}
						{viewAllHref ? (
							<>
								{" "}
								<Link
									className="font-medium underline underline-offset-2"
									href={viewAllHref}
								>
									Ver todos
								</Link>
							</>
						) : null}
					</p>
				) : null}
			</SurfaceBody>
		</Surface>
	);
}

/** The line an empty station, or an empty group of one, shows instead of rows. */
export function BoardEmptyLine({ children }: { children?: ReactNode }) {
	return (
		<p className="text-muted-foreground text-sm">
			{children ?? "Nada pendiente"}
		</p>
	);
}

export function BoardGroupTitle({
	children,
	count,
}: {
	children: ReactNode;
	count?: number;
}) {
	return (
		<h3 className="flex items-center gap-2 font-medium text-[0.8125rem] text-muted-foreground">
			{children}
			{count !== undefined ? (
				<span className="tabular-nums">({count})</span>
			) : null}
		</h3>
	);
}
