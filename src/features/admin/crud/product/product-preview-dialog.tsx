"use client";

import { AlertTriangleIcon, ImageIcon } from "lucide-react";
import { ProductCard } from "~/app/(storefront)/products/_components/product-card";
import { Badge } from "~/components/ui/badge";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "~/components/ui/card";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from "~/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/tabs";
import { toneClasses } from "~/components/ui/tone";
import { CartLineRow } from "~/features/cart/_components/cart-line-row";
import { homeOfferTerms } from "~/features/cart/cart-mappers";
import { CompactPurchase } from "~/features/catalog/_components/compact-purchase";
import { ProductImage } from "~/features/catalog/_components/product-image";
import { PurchasePrice } from "~/features/catalog/_components/purchase-panel";
import { toOfferPricing } from "~/features/catalog/purchase-panel";
import { HomeOfferCard } from "~/features/home/_components/home-offer-card";
import { cn } from "~/lib/utils";
import type { ProductPreview } from "~/shared/common/admin-crud/product.types";
import type { CartItem } from "~/shared/common/cart.types";
import { formatUnitLabel } from "~/shared/common/commerce.helpers";

type ProductPreviewDialogProps = {
	errorMessage?: string;
	isLoading?: boolean;
	onOpenChange: (open: boolean) => void;
	open: boolean;
	preview?: ProductPreview;
};

const ignoreCartItem = (_item: CartItem) => undefined;
const ignoreCartQuantity = (_item: CartItem, _quantity: string) => undefined;
const ignoreRemove = (_productClientTermsId: number) => undefined;
const ignore = () => undefined;

function PreviewUnavailable({
	title,
	description,
}: {
	title: string;
	description: string;
}) {
	return (
		<div className="flex min-h-52 flex-col items-center justify-center gap-3 border bg-muted/30 p-6 text-center">
			<ImageIcon className="size-8 text-muted-foreground" />
			<div className="flex max-w-md flex-col gap-1">
				<p className="font-medium">{title}</p>
				<p className="text-muted-foreground text-sm/relaxed">{description}</p>
			</div>
		</div>
	);
}

function PreviewWarnings({ warnings }: { warnings: string[] }) {
	if (warnings.length === 0) return null;

	return (
		<div
			className={cn(
				"flex gap-3 border p-3 text-sm",
				toneClasses.warning.soft,
				toneClasses.warning.border,
				toneClasses.warning.text,
			)}
		>
			<AlertTriangleIcon className="mt-0.5 size-4 shrink-0" />
			<ul className="flex flex-col gap-1">
				{warnings.map((warning) => (
					<li key={warning}>{warning}</li>
				))}
			</ul>
		</div>
	);
}

function ProductDetailPreview({ preview }: { preview: ProductPreview }) {
	const { adminProduct, catalogProduct } = preview;
	const imageUrls = Array.from(
		new Set(
			[
				adminProduct.cardImageUrl,
				adminProduct.cartImageUrl,
				...adminProduct.images,
			].filter((url): url is string => Boolean(url)),
		),
	);

	return (
		<div className="grid gap-4 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)]">
			<div className="flex flex-col gap-3">
				<ProductImage
					className="flex aspect-square w-full items-center justify-center"
					imageUrl={
						catalogProduct?.imageUrl ??
						adminProduct.cardImageUrl ??
						adminProduct.cartImageUrl
					}
					legend={{
						backdropColor:
							catalogProduct?.category?.photoBackgroundColor ?? null,
					}}
					name={adminProduct.name}
					placeholderClassName="bg-muted text-muted-foreground"
				/>
				{imageUrls.length > 1 ? (
					<div className="grid grid-cols-3 gap-2">
						{imageUrls.slice(0, 6).map((imageUrl) => (
							<ProductImage
								className="flex aspect-square items-center justify-center"
								imageUrl={imageUrl}
								key={imageUrl}
								name={adminProduct.name}
								placeholderClassName="bg-muted text-muted-foreground"
							/>
						))}
					</div>
				) : null}
			</div>

			<Card>
				<CardHeader>
					<div className="flex flex-wrap gap-2">
						<Badge variant={adminProduct.active ? "secondary" : "outline"}>
							{adminProduct.active ? "Activo" : "Inactivo"}
						</Badge>
						{adminProduct.deleted ? (
							<Badge variant="destructive">Eliminado</Badge>
						) : null}
					</div>
					<CardTitle>{adminProduct.name}</CardTitle>
					<CardDescription>
						{adminProduct.brand?.name ?? "Sin marca"}
					</CardDescription>
				</CardHeader>
				<CardContent className="flex flex-col gap-4">
					<p className="text-muted-foreground text-sm/relaxed">
						{adminProduct.description ??
							"Producto sin descripción configurada en el catálogo."}
					</p>
					<div className="grid gap-3 text-sm sm:grid-cols-2">
						<div>
							<p className="text-muted-foreground text-xs">Unidad</p>
							<p className="font-medium">
								{formatUnitLabel(1, adminProduct.unit, adminProduct)}
							</p>
						</div>
						<div>
							<p className="text-muted-foreground text-xs">
								Proveedor por defecto
							</p>
							<p className="font-medium">
								{adminProduct.defaultSupplier?.name ?? "Sin proveedor"}
							</p>
						</div>
					</div>
					{catalogProduct ? (
						<PurchasePrice
							pricing={toOfferPricing(
								catalogProduct.terms,
								catalogProduct.unit,
								catalogProduct,
							)}
							showDiscount
						/>
					) : null}
				</CardContent>
			</Card>
		</div>
	);
}

export function ProductPreviewDialog({
	errorMessage,
	isLoading,
	onOpenChange,
	open,
	preview,
}: ProductPreviewDialogProps) {
	return (
		<Dialog onOpenChange={onOpenChange} open={open}>
			<DialogContent className="max-h-[calc(100vh-2rem)] overflow-y-auto sm:max-w-5xl">
				<DialogHeader>
					<DialogTitle>Preview de producto</DialogTitle>
					<DialogDescription>
						Vista simulada del producto en los componentes públicos y de
						carrito.
					</DialogDescription>
				</DialogHeader>

				{isLoading ? (
					<div className="grid min-h-72 place-items-center border bg-muted/30 p-6 text-muted-foreground text-sm">
						Cargando preview...
					</div>
				) : errorMessage ? (
					<PreviewUnavailable
						description={errorMessage}
						title="No se pudo cargar el preview"
					/>
				) : preview ? (
					<div className="flex flex-col gap-4">
						<PreviewWarnings warnings={preview.warnings} />
						<Tabs defaultValue="card">
							<TabsList className="max-w-full overflow-x-auto" variant="line">
								<TabsTrigger value="card">Tarjeta</TabsTrigger>
								<TabsTrigger value="cart">Carrito</TabsTrigger>
								<TabsTrigger value="home">Home</TabsTrigger>
								<TabsTrigger value="detail">Detalle</TabsTrigger>
							</TabsList>
							<TabsContent value="card">
								{preview.catalogProduct ? (
									<div className="max-w-54">
										<ProductCard
											disabled
											inCartQuantity={null}
											onAdd={ignore}
											onDetails={ignore}
											onQuantityChange={ignore}
											onRemove={ignore}
											product={preview.catalogProduct}
										/>
									</div>
								) : (
									<PreviewUnavailable
										description="La tarjeta pública necesita términos de cliente vigentes para mostrar precio y acciones."
										title="Tarjeta pública no disponible"
									/>
								)}
							</TabsContent>
							<TabsContent value="cart">
								{preview.cartItem ? (
									<CartLineRow
										disabled
										item={preview.cartItem}
										onDecrement={ignoreCartItem}
										onIncrement={ignoreCartItem}
										onQuantityCommit={ignoreCartQuantity}
										onRemove={ignoreRemove}
										variant="full"
									/>
								) : (
									<PreviewUnavailable
										description="El carrito necesita términos de cliente vigentes para calcular cantidad mínima y subtotal."
										title="Preview de carrito no disponible"
									/>
								)}
							</TabsContent>
							<TabsContent value="home">
								{preview.homeOffer ? (
									<div className="max-w-54">
										<HomeOfferCard offer={preview.homeOffer}>
											<CompactPurchase
												disabled
												inCartQuantity={null}
												name={preview.homeOffer.productName}
												onAdd={ignore}
												onQuantityChange={ignore}
												onRemove={ignore}
												presentation={preview.homeOffer}
												terms={homeOfferTerms(preview.homeOffer)}
												unit={preview.homeOffer.unit}
											/>
										</HomeOfferCard>
									</div>
								) : (
									<PreviewUnavailable
										description="La sección principal sólo muestra productos activos con términos vigentes."
										title="Preview de home no disponible"
									/>
								)}
							</TabsContent>
							<TabsContent value="detail">
								<ProductDetailPreview preview={preview} />
							</TabsContent>
						</Tabs>
					</div>
				) : (
					<PreviewUnavailable
						description="Seleccioná un producto desde el menú de acciones para revisar sus vistas."
						title="Sin producto seleccionado"
					/>
				)}
			</DialogContent>
		</Dialog>
	);
}
