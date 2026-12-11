"use client";

import { createContext, type ReactNode, useContext, useMemo } from "react";
import { homeOfferTerms } from "~/features/cart/cart-mappers";
import { useCartActions } from "~/features/cart/use-cart-sync";
import {
	PurchasePanel,
	usePurchaseQuantity,
} from "~/features/catalog/_components/purchase-panel";
import { getCompactPurchaseLabels } from "~/features/catalog/compact-purchase";
import type { HomeOffer } from "~/shared/common/home.types";
import { useCartStore } from "~/store/cart-store";

type HomeOfferQuantityState = {
	quantity: string;
	setQuantity: (quantity: string) => void;
};

const HomeOfferQuantityContext = createContext<HomeOfferQuantityState | null>(
	null,
);

export function HomeOfferQuantityProvider({
	offer,
	children,
}: {
	offer: HomeOffer;
	children: ReactNode;
}) {
	const [quantity, setQuantity] = usePurchaseQuantity(homeOfferTerms(offer));
	const value = useMemo(
		() => ({ quantity, setQuantity }),
		[quantity, setQuantity],
	);
	return (
		<HomeOfferQuantityContext.Provider value={value}>
			{children}
		</HomeOfferQuantityContext.Provider>
	);
}

/** The card's selected quantity, or the MOQ outside a home offer card. */
export function useHomeOfferQuantity(offer: HomeOffer) {
	return useContext(HomeOfferQuantityContext)?.quantity ?? offer.moq;
}

export function HomeOfferPurchasePanel({
	offer,
	action,
	size,
	isAuthenticated,
	userId,
}: {
	offer: HomeOffer;
	action?: ReactNode;
	size?: "default" | "hero";
	isAuthenticated: boolean;
	userId: string | null;
}) {
	const state = useContext(HomeOfferQuantityContext);
	const hasHydrated = useCartStore((store) => store.hasHydrated);
	const cartItem = useCartStore((store) =>
		store.hasHydrated
			? store.items[String(offer.productClientTermsId)]
			: undefined,
	);
	const { updateQuantity, removeItem, isPending } = useCartActions({
		isAuthenticated,
		userId,
	});
	const terms = homeOfferTerms(offer);
	if (!state) {
		throw new Error(
			"HomeOfferPurchasePanel must render inside HomeOfferQuantityProvider",
		);
	}

	return (
		<PurchasePanel
			action={action}
			cart={{
				labels: getCompactPurchaseLabels(
					offer.productName,
					terms,
					offer.unit,
					offer,
				),
				onQuantityChange: (quantity) => {
					if (cartItem) updateQuantity(cartItem, quantity);
				},
				onRemove: () => removeItem(offer.productClientTermsId),
			}}
			disabled={!hasHydrated || isPending}
			inCartQuantity={cartItem?.quantity ?? null}
			onQuantityChange={state.setQuantity}
			presentation={offer}
			quantity={state.quantity}
			size={size}
			terms={terms}
			unit={offer.unit}
		/>
	);
}
