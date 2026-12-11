"use client";

import { AlertCircleIcon, HeartIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo } from "react";

import { ProductCard } from "~/app/(storefront)/products/_components/product-card";
import { Alert, AlertDescription, AlertTitle } from "~/components/ui/alert";
import { Button } from "~/components/ui/button";
import {
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "~/components/ui/empty";
import { Skeleton } from "~/components/ui/skeleton";
import { catalogProductToCartItem } from "~/features/cart/cart-mappers";
import { useCartActions } from "~/features/cart/use-cart-sync";
import { ProductCardGrid } from "~/features/catalog/_components/product-card-grid";
import { useCartStore } from "~/store/cart-store";
import { api } from "~/trpc/react";
import { UnavailableFavoriteCard } from "./unavailable-favorite-card";

const skeletonKeys = ["a", "b", "c", "d"];

export function FavoritesClient({ userId }: { userId: string }) {
	const router = useRouter();
	const favoritesQuery = api.favorites.list.useQuery();
	const cartActions = useCartActions({ isAuthenticated: true, userId });
	const hasHydrated = useCartStore((state) => state.hasHydrated);
	const cartItems = cartActions.cart.items;
	const cartItemsByTerms = useMemo(
		() => new Map(cartItems.map((item) => [item.productClientTermsId, item])),
		[cartItems],
	);

	if (favoritesQuery.isLoading) {
		return (
			<ProductCardGrid>
				{skeletonKeys.map((key) => (
					<Skeleton className="aspect-[3/4] w-full rounded-4xl" key={key} />
				))}
			</ProductCardGrid>
		);
	}

	if (favoritesQuery.isError) {
		return (
			<Alert variant="destructive">
				<AlertCircleIcon />
				<AlertTitle>No pudimos cargar tus favoritos</AlertTitle>
				<AlertDescription>
					Intentá nuevamente en unos instantes.
				</AlertDescription>
			</Alert>
		);
	}

	const favorites = favoritesQuery.data ?? [];
	if (favorites.length === 0) {
		return (
			<Empty className="border bg-brand-warm text-brand-warm-foreground">
				<EmptyHeader>
					<EmptyMedia variant="icon">
						<HeartIcon />
					</EmptyMedia>
					<EmptyTitle>Todavía no guardaste favoritos</EmptyTitle>
					<EmptyDescription>
						Tocá el corazón de un producto para tenerlo a mano en la compra de
						cada semana.
					</EmptyDescription>
				</EmptyHeader>
				<EmptyContent>
					<Button asChild variant="highlight">
						<Link href="/products">Ver productos</Link>
					</Button>
				</EmptyContent>
			</Empty>
		);
	}

	return (
		<ProductCardGrid>
			{favorites.map((favorite) =>
				favorite.available ? (
					<ProductCard
						disabled={cartActions.isPending || !hasHydrated}
						inCartQuantity={
							cartItemsByTerms.get(favorite.product.terms.id)?.quantity ?? null
						}
						key={favorite.product.id}
						onAdd={(product, quantity) =>
							cartActions.setItem(catalogProductToCartItem(product, quantity))
						}
						onDetails={(productId) =>
							router.push(`/products?product=${productId}`)
						}
						onQuantityChange={(product, quantity) => {
							const item = cartItemsByTerms.get(product.terms.id);
							if (item) cartActions.updateQuantity(item, quantity);
						}}
						onRemove={(product) => cartActions.removeItem(product.terms.id)}
						product={favorite.product}
					/>
				) : (
					<UnavailableFavoriteCard
						key={favorite.product.id}
						product={favorite.product}
					/>
				),
			)}
		</ProductCardGrid>
	);
}
