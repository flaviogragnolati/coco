import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { FavoriteToggle } from "~/features/catalog/_components/favorite-toggle";
import { ProductBrandLine } from "~/features/catalog/_components/product-brand-line";
import { ProductCardBadges } from "~/features/catalog/_components/product-card-badges";
import { ProductImage } from "~/features/catalog/_components/product-image";
import type { FavoriteListItem } from "~/shared/common/favorites.types";

/**
 * A saved product that cannot be bought this week: dimmed, without a cart
 * button. The heart stays, to take it out of favorites.
 */
export function UnavailableFavoriteCard({
	product,
}: {
	product: Extract<FavoriteListItem, { available: false }>["product"];
}) {
	return (
		<Card className="h-full gap-0 overflow-hidden py-0" size="sm">
			<div className="relative">
				<ProductImage
					className="flex aspect-square w-full items-center justify-center opacity-50 grayscale"
					imageUrl={product.imageUrl}
					name={product.name}
					placeholderClassName="bg-muted text-muted-foreground"
				/>
				<ProductCardBadges
					favorite={
						<FavoriteToggle productId={product.id} productName={product.name} />
					}
				/>
			</div>
			<CardHeader className="px-3 pt-3 opacity-70 sm:px-4">
				<ProductBrandLine brandName={product.brand?.name} />
				<CardTitle>
					<h2 className="line-clamp-2 font-heading text-sm/snug sm:text-base">
						{product.name}
					</h2>
				</CardTitle>
			</CardHeader>
			<CardContent className="mt-auto px-3 pt-2 pb-3 sm:px-4 sm:pb-4">
				<p className="font-medium text-muted-foreground text-sm">
					Esta semana no está
				</p>
			</CardContent>
		</Card>
	);
}
