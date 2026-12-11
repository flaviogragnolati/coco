"use client";

import { HeartIcon } from "lucide-react";

import { useFavorites } from "~/features/favorites/favorites-provider";
import { cn } from "~/lib/utils";

/**
 * The heart over a product photo. Inert, and drawn empty, where no favorites
 * provider is mounted: the tutorial shows it but never writes (ADR 0012).
 */
export function FavoriteToggle({
	productId,
	productName,
	className,
}: {
	productId: number;
	productName: string;
	className?: string;
}) {
	const favorites = useFavorites();
	const saved = favorites?.isFavorite(productId) ?? false;
	return (
		<button
			aria-label={
				saved
					? `Quitar ${productName} de favoritos`
					: `Guardar ${productName} en favoritos`
			}
			aria-pressed={saved}
			className={cn(
				"flex size-11 items-center justify-center rounded-full bg-background/90 text-foreground shadow-sm transition-colors hover:bg-background focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2",
				className,
			)}
			disabled={favorites === null}
			onClick={() => favorites?.toggle(productId)}
			type="button"
		>
			<HeartIcon
				aria-hidden="true"
				className={cn("size-5", saved && "fill-highlight text-highlight")}
			/>
		</button>
	);
}
