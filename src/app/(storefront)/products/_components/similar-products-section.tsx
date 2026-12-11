"use client";

import { useMemo } from "react";

import { Skeleton } from "~/components/ui/skeleton";
import type { CatalogProductDetail } from "~/shared/common/catalog.types";
import { api } from "~/trpc/react";
import { selectSimilarProducts } from "./catalog-filtering";
import type { ProductCardHandlers } from "./product-card";
import { ProductMiniCard } from "./product-mini-card";

type SimilarProductsSectionProps = ProductCardHandlers & {
	cartQuantities: Map<number, string>;
	disabled?: boolean;
	product: CatalogProductDetail;
	onSelect: (productId: number) => void;
};

const skeletonKeys = ["a", "b", "c"];

export function SimilarProductsSection({
	cartQuantities,
	disabled,
	product,
	onSelect,
	...handlers
}: SimilarProductsSectionProps) {
	// Deduped by React Query against the query ProductsClient already issued, so
	// opening the dialog costs no extra request.
	const catalogQuery = api.catalog.list.useQuery();
	const catalog = catalogQuery.data;

	const similar = useMemo(
		() => (catalog ? selectSimilarProducts(catalog, product, 3) : []),
		[catalog, product],
	);

	if (catalogQuery.isLoading) {
		return (
			<div className="grid grid-cols-1 gap-2 border-t pt-4 sm:grid-cols-3">
				{skeletonKeys.map((key) => (
					<Skeleton className="h-20 w-full rounded-2xl" key={key} />
				))}
			</div>
		);
	}

	// A failed or empty similars lookup stays silent: the customer opened the
	// dialog for the main product, not for this section.
	if (similar.length === 0) return null;

	return (
		<section className="flex flex-col gap-3 border-t pt-4">
			<h3 className="font-heading font-semibold text-sm">
				Productos similares
			</h3>
			{/* A third of the row each, so one or two similars sit centered. */}
			<div className="grid grid-cols-1 gap-2 sm:grid-cols-[repeat(auto-fit,calc((100%-1rem)/3))] sm:justify-center">
				{similar.map((candidate) => (
					<ProductMiniCard
						{...handlers}
						disabled={disabled}
						inCartQuantity={cartQuantities.get(candidate.terms.id) ?? null}
						key={candidate.id}
						onSelect={onSelect}
						product={candidate}
					/>
				))}
			</div>
		</section>
	);
}
