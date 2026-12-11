"use client";

import {
	PurchaseActionButton,
	PurchasePanel,
	usePurchaseQuantity,
} from "~/features/catalog/_components/purchase-panel";
import { getCompactPurchaseLabels } from "~/features/catalog/compact-purchase";
import type { CatalogProductListItem } from "~/shared/common/catalog.types";
import type { ProductCardHandlers } from "./product-card";

export type CatalogPurchaseHandlers = ProductCardHandlers;

/** Key it by the terms id: the selection belongs to one set of terms. */
export function CatalogProductPurchase({
	disabled,
	inCartQuantity,
	product,
	showDiscount,
	transferDiscountPercent,
	onAdd,
	onQuantityChange,
	onRemove,
}: CatalogPurchaseHandlers & {
	disabled?: boolean;
	inCartQuantity: string | null;
	product: CatalogProductListItem;
	showDiscount?: boolean;
	transferDiscountPercent?: number | null;
}) {
	const [quantity, setQuantity] = usePurchaseQuantity(product.terms);
	return (
		<PurchasePanel
			action={
				<PurchaseActionButton
					disabled={disabled}
					onAdd={() => onAdd(product, quantity)}
				/>
			}
			cart={{
				labels: getCompactPurchaseLabels(
					product.name,
					product.terms,
					product.unit,
					product,
				),
				onQuantityChange: (next) => onQuantityChange(product, next),
				onRemove: () => onRemove(product),
			}}
			disabled={disabled}
			inCartQuantity={inCartQuantity}
			onQuantityChange={setQuantity}
			presentation={product}
			quantity={quantity}
			showDiscount={showDiscount}
			terms={product.terms}
			transferDiscountPercent={transferDiscountPercent}
			unit={product.unit}
		/>
	);
}
