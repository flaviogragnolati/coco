"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";

import {
	buildAnnouncedToast,
	buildAppliedToast,
} from "~/features/admin/crud/_lib/fulfillment-effects";
import { useFulfillmentInvalidation } from "~/features/admin/crud/_lib/use-fulfillment-invalidation";
import type { SupplierOrderCommandKey } from "~/shared/common/admin-crud/supplier-order.types";
import { api } from "~/trpc/react";
import { supplierOrderDisclosures } from "./supplier-order.effects";
import { SupplierOrderCancelDialog } from "./supplier-order-cancel-dialog";
import { SupplierOrderConfirmDialog } from "./supplier-order-confirm-dialog";
import { SupplierOrderDispatchDialog } from "./supplier-order-dispatch-dialog";
import { SupplierOrderRequestDialog } from "./supplier-order-request-dialog";

type SupplierOrderCommandTarget = {
	command: SupplierOrderCommandKey;
	supplierOrderId: number;
	/** Set only for `cancelLine`. */
	lotItemId?: number;
};

/**
 * The supplier order commands as something any screen can launch: the mutations,
 * their toasts, the target's detail and the dialogs. A screen calls `run` and
 * renders `dialogs` once.
 *
 * A dialog opens only once the target's detail has loaded, because the dialogs
 * seed their fields from it when they open.
 */
export function useSupplierOrderCommands() {
	const [target, setTarget] = useState<SupplierOrderCommandTarget | null>(null);
	const invalidate = useFulfillmentInvalidation();

	const detailQuery = api.admin.supplierOrder.getById.useQuery(
		{ id: target?.supplierOrderId ?? 0 },
		{ enabled: target !== null },
	);
	const detail =
		target !== null && detailQuery.data?.id === target.supplierOrderId
			? detailQuery.data
			: undefined;
	const detailError = target !== null ? detailQuery.error : null;

	// `cancelLine` shares its dialog with `cancel`; the line is what tells them apart.
	const lotItem =
		target?.command === "cancelLine"
			? detail?.lots
					.flatMap((lot) => lot.lotItems)
					.find((candidate) => candidate.id === target.lotItemId)
			: undefined;
	const lineMissing =
		target?.command === "cancelLine" &&
		detail !== undefined &&
		lotItem === undefined;

	useEffect(() => {
		if (!detailError) return;
		toast.error(detailError.message || "No se pudo cargar la orden");
		setTarget(null);
	}, [detailError]);

	// Without the line the shared dialog would cancel the whole order instead.
	useEffect(() => {
		if (!lineMissing) return;
		toast.error("No se encontró la línea a cancelar");
		setTarget(null);
	}, [lineMissing]);

	const close = () => setTarget(null);
	const isOpen = (...commands: SupplierOrderCommandKey[]) =>
		target !== null &&
		detail !== undefined &&
		!lineMissing &&
		commands.includes(target.command);
	const onOpenChange = (open: boolean) => {
		if (!open) close();
	};

	// The pure-ladder commands report the effects they announced, resolved against
	// the detail the dialog was showing: a successful one performed exactly that
	// cascade by construction.
	const requestMutation = api.admin.supplierOrder.request.useMutation({
		onSuccess: async () => {
			const { title, description } = buildAnnouncedToast(
				"Orden solicitada al proveedor",
				supplierOrderDisclosures.request,
				{ supplierOrder: detail },
			);
			toast.success(title, { description });
			close();
			await invalidate();
		},
		onError: (error) => {
			toast.error(error.message || "No se pudo solicitar la orden");
		},
	});
	const confirmMutation = api.admin.supplierOrder.confirm.useMutation({
		onSuccess: async (result) => {
			const { title, description } = buildAppliedToast(
				"Orden confirmada",
				result.applied,
			);
			toast.success(title, { description });
			close();
			await invalidate();
		},
		onError: (error) => {
			toast.error(error.message || "No se pudo confirmar la orden");
		},
	});
	const registerDispatchMutation =
		api.admin.supplierOrder.registerDispatch.useMutation({
			onSuccess: async (result) => {
				const { title, description } = buildAppliedToast(
					"Despacho registrado",
					result.applied,
				);
				toast.success(title, { description });
				close();
				await invalidate();
			},
			onError: (error) => {
				toast.error(error.message || "No se pudo registrar el despacho");
			},
		});
	const cancelMutation = api.admin.supplierOrder.cancel.useMutation({
		onSuccess: async () => {
			const { title, description } = buildAnnouncedToast(
				"Orden cancelada",
				supplierOrderDisclosures.cancel,
				{ supplierOrder: detail },
			);
			toast.warning(title, { description });
			close();
			await invalidate();
		},
		onError: (error) => {
			toast.error(error.message || "No se pudo cancelar la orden");
		},
	});
	const cancelLineMutation = api.admin.supplierOrder.cancelLine.useMutation({
		onSuccess: async () => {
			const { title, description } = buildAnnouncedToast(
				"Línea cancelada",
				supplierOrderDisclosures.cancelLine,
				{ supplierOrder: detail, lotItem },
			);
			toast.warning(title, { description });
			close();
			await invalidate();
		},
		onError: (error) => {
			toast.error(error.message || "No se pudo cancelar la línea");
		},
	});

	const dialogs = (
		<>
			<SupplierOrderRequestDialog
				isSubmitting={requestMutation.isPending}
				onOpenChange={onOpenChange}
				onSubmit={(values) => {
					if (detail) requestMutation.mutate({ id: detail.id, ...values });
				}}
				open={isOpen("request")}
				supplierOrder={detail}
			/>

			<SupplierOrderConfirmDialog
				isSubmitting={confirmMutation.isPending}
				onOpenChange={onOpenChange}
				onSubmit={(values) => confirmMutation.mutate(values)}
				open={isOpen("confirm")}
				supplierOrder={detail}
			/>

			<SupplierOrderDispatchDialog
				isSubmitting={registerDispatchMutation.isPending}
				onOpenChange={onOpenChange}
				onSubmit={(values) => registerDispatchMutation.mutate(values)}
				open={isOpen("registerDispatch")}
				supplierOrder={detail}
			/>

			<SupplierOrderCancelDialog
				isSubmitting={cancelMutation.isPending || cancelLineMutation.isPending}
				lotItem={lotItem}
				onOpenChange={onOpenChange}
				onSubmit={({ reason }) => {
					if (!detail) return;

					if (lotItem) {
						cancelLineMutation.mutate({
							id: detail.id,
							lotItemId: lotItem.id,
							reason,
						});
						return;
					}

					cancelMutation.mutate({ id: detail.id, reason });
				}}
				open={isOpen("cancel", "cancelLine")}
				supplierOrder={detail}
			/>
		</>
	);

	return {
		run: (
			command: SupplierOrderCommandKey,
			supplierOrderId: number,
			options?: { lotItemId?: number },
		) => setTarget({ command, supplierOrderId, lotItemId: options?.lotItemId }),
		/** The command whose detail is still loading, for a pending indicator. */
		loading: target !== null && detail === undefined ? target : null,
		dialogs,
	};
}
