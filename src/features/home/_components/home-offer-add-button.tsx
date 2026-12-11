"use client";

import { homeOfferToCartItem } from "~/features/cart/cart-mappers";
import { useCartActions } from "~/features/cart/use-cart-sync";
import { PurchaseActionButton } from "~/features/catalog/_components/purchase-panel";
import type { HomeOffer } from "~/shared/common/home.types";
import { useCartStore } from "~/store/cart-store";
import { useHomeOfferQuantity } from "./home-offer-quantity";

export function HomeOfferAddButton({
	offer,
	isAuthenticated,
	userId,
}: {
	offer: HomeOffer;
	isAuthenticated: boolean;
	userId: string | null;
}) {
	const { setItem, isPending } = useCartActions({ isAuthenticated, userId });
	const hasHydrated = useCartStore((state) => state.hasHydrated);
	const quantity = useHomeOfferQuantity(offer);
	return (
		<PurchaseActionButton
			disabled={isPending || !hasHydrated}
			onAdd={() => setItem(homeOfferToCartItem(offer, quantity))}
		/>
	);
}
