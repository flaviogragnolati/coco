"use client";

import { useRouter } from "next/navigation";
import {
	createContext,
	type ReactNode,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useRef,
} from "react";
import { toast } from "sonner";

import { api } from "~/trpc/react";
import {
	loginHrefReturningTo,
	savePendingFavorite,
	takePendingFavorite,
} from "./pending-favorite";

type FavoritesState = {
	isFavorite: (productId: number) => boolean;
	toggle: (productId: number) => void;
};

const FavoritesContext = createContext<FavoritesState | null>(null);

/**
 * The customer's saved products, for every heart on the page. Without a
 * session a heart sends to sign in and the product is saved on the way back.
 */
export function FavoritesProvider({
	isAuthenticated,
	children,
}: {
	isAuthenticated: boolean;
	children: ReactNode;
}) {
	const router = useRouter();
	const utils = api.useUtils();
	const idsQuery = api.favorites.productIds.useQuery(undefined, {
		enabled: isAuthenticated,
		staleTime: 60_000,
	});
	const ids = useMemo(() => new Set(idsQuery.data ?? []), [idsQuery.data]);

	const settle = () => {
		void utils.favorites.productIds.invalidate();
		void utils.favorites.list.invalidate();
	};
	const setLocal = (productId: number, saved: boolean) => {
		utils.favorites.productIds.setData(undefined, (current = []) =>
			saved
				? [...new Set([...current, productId])]
				: current.filter((id) => id !== productId),
		);
	};
	const add = api.favorites.add.useMutation({
		onMutate: ({ productId }) => setLocal(productId, true),
		onError: (_error, { productId }) => {
			setLocal(productId, false);
			toast.error("No pudimos guardar el favorito");
		},
		onSettled: settle,
	});
	const remove = api.favorites.remove.useMutation({
		onMutate: ({ productId }) => setLocal(productId, false),
		onError: (_error, { productId }) => {
			setLocal(productId, true);
			toast.error("No pudimos quitar el favorito");
		},
		onSettled: settle,
	});

	const addPending = useRef(add.mutate);
	addPending.current = add.mutate;
	useEffect(() => {
		if (!isAuthenticated) return;
		const productId = takePendingFavorite(window.sessionStorage);
		if (productId === null) return;
		addPending.current(
			{ productId },
			{ onSuccess: () => toast.success("Lo guardamos en tus favoritos") },
		);
	}, [isAuthenticated]);

	const toggle = useCallback(
		(productId: number) => {
			if (!isAuthenticated) {
				savePendingFavorite(window.sessionStorage, productId);
				const { pathname, search } = window.location;
				router.push(loginHrefReturningTo(`${pathname}${search}`));
				return;
			}
			if (ids.has(productId)) remove.mutate({ productId });
			else add.mutate({ productId });
		},
		[isAuthenticated, ids, add.mutate, remove.mutate, router],
	);

	const value = useMemo(
		() => ({ isFavorite: (productId: number) => ids.has(productId), toggle }),
		[ids, toggle],
	);
	return (
		<FavoritesContext.Provider value={value}>
			{children}
		</FavoritesContext.Provider>
	);
}

/** Null outside the storefront, such as in the tutorial's scenes. */
export function useFavorites() {
	return useContext(FavoritesContext);
}
