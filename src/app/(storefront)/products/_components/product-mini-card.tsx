"use client";

import { CompactPurchase } from "~/features/catalog/_components/compact-purchase";
import { FavoriteToggle } from "~/features/catalog/_components/favorite-toggle";
import { ProductBrandLine } from "~/features/catalog/_components/product-brand-line";
import { ProductImage } from "~/features/catalog/_components/product-image";
import { getInitialPurchaseQuantity } from "~/features/catalog/purchase-panel";
import type { CatalogProductListItem } from "~/shared/common/catalog.types";
import type { ProductCardHandlers } from "./product-card";

type ProductMiniCardProps = ProductCardHandlers & {
	disabled?: boolean;
	/** The quantity already in the cart, or `null` when it is not there. */
	inCartQuantity: string | null;
	product: CatalogProductListItem;
	onSelect: (productId: number) => void;
};

/**
 * A similar product inside the product dialog: photo and name open it, and the
 * same cart button and stepper as a catalog card add it without leaving.
 */
export function ProductMiniCard({
	disabled,
	inCartQuantity,
	product,
	onAdd,
	onQuantityChange,
	onRemove,
	onSelect,
}: ProductMiniCardProps) {
	return (
		<article className="flex gap-3 rounded-2xl bg-card p-2 shadow-xs ring-1 ring-foreground/5 dark:ring-foreground/10">
			<button
				aria-label={`Ver ${product.name}`}
				className="shrink-0 self-start rounded-xl focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2"
				onClick={() => onSelect(product.id)}
				type="button"
			>
				<ProductImage
					className="flex aspect-square w-16 items-center justify-center rounded-xl"
					imageUrl={product.imageUrl}
					name={product.name}
					placeholderClassName="bg-muted text-muted-foreground"
				/>
			</button>
			<div className="flex min-w-0 flex-1 flex-col gap-1">
				<div className="flex items-start justify-between gap-1">
					<div className="min-w-0">
						<ProductBrandLine brandName={product.brand?.name} />
						<h4 className="line-clamp-2 text-xs">
							<button
								className="rounded-sm text-left hover:underline focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2"
								onClick={() => onSelect(product.id)}
								type="button"
							>
								{product.name}
							</button>
						</h4>
					</div>
					<FavoriteToggle
						className="-mt-1 -mr-1 shrink-0 shadow-none"
						productId={product.id}
						productName={product.name}
					/>
				</div>
				<CompactPurchase
					disabled={disabled}
					inCartQuantity={inCartQuantity}
					name={product.name}
					onAdd={() =>
						onAdd(product, getInitialPurchaseQuantity(product.terms))
					}
					onQuantityChange={(quantity) => onQuantityChange(product, quantity)}
					onRemove={() => onRemove(product)}
					presentation={product}
					terms={product.terms}
					unit={product.unit}
				/>
			</div>
		</article>
	);
}
