import { cn } from "~/lib/utils";

/**
 * The brand on its own line over a product's name, in small capitals. Nothing
 * without a brand. Hook-free so server-rendered views can use it.
 */
export function ProductBrandLine({
	brandName,
	className,
}: {
	brandName: string | null | undefined;
	className?: string;
}) {
	if (!brandName) return null;
	return (
		<span
			className={cn(
				"block truncate font-semibold text-[0.6875rem] text-muted-foreground uppercase tracking-widest",
				className,
			)}
		>
			{brandName}
		</span>
	);
}
