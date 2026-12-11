"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";

import {
	buildAnnouncedToast,
	buildAppliedToast,
} from "~/features/admin/crud/_lib/fulfillment-effects";
import type { CommandDisclosure } from "~/features/admin/crud/_lib/fulfillment-effects.types";
import { useFulfillmentInvalidation } from "~/features/admin/crud/_lib/use-fulfillment-invalidation";
import type { ShipmentCommandKey } from "~/shared/common/admin-crud/shipment.types";
import { api } from "~/trpc/react";
import {
	type ShipmentDisclosureContext,
	shipmentDisclosures,
} from "./shipment.effects";
import { ShipmentAddPackagesDialog } from "./shipment-add-packages-dialog";
import {
	ShipmentCreateEndUserDialog,
	type ShipmentCreateEndUserInitial,
} from "./shipment-create-end-user-dialog";
import { ShipmentDeliverDialog } from "./shipment-deliver-dialog";
import { ShipmentDispatchDialog } from "./shipment-dispatch-dialog";
import { ShipmentExceptionDialog } from "./shipment-exception-dialog";
import { ShipmentReceiveDialog } from "./shipment-receive-dialog";
import { ShipmentRecoverDialog } from "./shipment-recover-dialog";
import { ShipmentRetryDialog } from "./shipment-retry-dialog";

type ShipmentCommandTarget = {
	command: ShipmentCommandKey;
	shipmentId: number;
};

/**
 * The shipment commands as something any screen can launch: the mutations, their
 * toasts, the target's detail and the dialogs. A screen calls `run` and renders
 * `dialogs` once.
 *
 * A dialog opens only once the target's detail has loaded, because the dialogs
 * seed their fields from it when they open.
 */
export function useShipmentCommands(options?: {
	/** `retry` and `createEndUser` produce another shipment; this hands over its id. */
	onNewShipment?: (shipmentId: number) => void;
}) {
	const [target, setTarget] = useState<ShipmentCommandTarget | null>(null);
	const [create, setCreate] = useState<{
		initial?: ShipmentCreateEndUserInitial;
	} | null>(null);
	const invalidate = useFulfillmentInvalidation();

	const detailQuery = api.admin.shipment.getById.useQuery(
		{ id: target?.shipmentId ?? 0 },
		{ enabled: target !== null },
	);
	const detail =
		target !== null && detailQuery.data?.id === target.shipmentId
			? detailQuery.data
			: undefined;
	const detailError = target !== null ? detailQuery.error : null;

	useEffect(() => {
		if (!detailError) return;
		toast.error(detailError.message || "No se pudo cargar el envío");
		setTarget(null);
	}, [detailError]);

	const close = () => setTarget(null);
	const isOpen = (...commands: ShipmentCommandKey[]) =>
		target !== null &&
		detail !== undefined &&
		commands.includes(target.command);
	const onOpenChange = (open: boolean) => {
		if (!open) close();
	};

	/**
	 * The pure-ladder commands report the effects they announced, resolved against
	 * the detail the dialog was showing: a successful one performed exactly that
	 * cascade by construction.
	 */
	const commandOptions = (
		successMessage: string,
		failureMessage: string,
		disclosure: CommandDisclosure<ShipmentDisclosureContext>,
	) => ({
		onSuccess: async () => {
			const { title, description } = buildAnnouncedToast(
				successMessage,
				disclosure,
				{ shipment: detail },
			);
			toast.success(title, { description });
			close();
			await invalidate();
		},
		onError: (error: { message: string }) => {
			toast.error(error.message || failureMessage);
		},
	});

	const dispatchMutation = api.admin.shipment.dispatch.useMutation(
		commandOptions(
			"Envío despachado",
			"No se pudo despachar el envío",
			shipmentDisclosures.dispatch,
		),
	);
	const receiveMutation = api.admin.shipment.receive.useMutation({
		onSuccess: async (result) => {
			const { title, description } = buildAppliedToast(
				"Envío recibido",
				result.applied,
			);
			toast.success(title, { description });
			close();
			await invalidate();
		},
		onError: (error) => {
			toast.error(error.message || "No se pudo recibir el envío");
		},
	});
	const markDelayedMutation = api.admin.shipment.markDelayed.useMutation(
		commandOptions(
			"Envío demorado",
			"No se pudo demorar el envío",
			shipmentDisclosures.markDelayed,
		),
	);
	const markFailedMutation = api.admin.shipment.markFailed.useMutation(
		commandOptions(
			"Envío marcado como fallido",
			"No se pudo marcar el envío",
			shipmentDisclosures.markFailed,
		),
	);
	const recoverMutation = api.admin.shipment.recover.useMutation(
		commandOptions(
			"Envío recuperado",
			"No se pudo recuperar el envío",
			shipmentDisclosures.recover,
		),
	);
	const deliverMutation = api.admin.shipment.deliver.useMutation(
		commandOptions(
			"Envío entregado",
			"No se pudo entregar el envío",
			shipmentDisclosures.deliver,
		),
	);
	const addPackagesMutation = api.admin.shipment.addPackages.useMutation(
		commandOptions(
			"Paquetes agregados",
			"No se pudieron agregar los paquetes",
			shipmentDisclosures.addPackages,
		),
	);
	const createEndUserMutation = api.admin.shipment.createEndUser.useMutation({
		onSuccess: async (result) => {
			toast.success("Envío al cliente creado", {
				description: `${result.internalCode} · ${result.packageCount} paquete(s) · ${result.transportedQuantity}`,
			});
			setCreate(null);
			options?.onNewShipment?.(result.id);
			await invalidate();
		},
		onError: (error) => {
			toast.error(error.message || "No se pudo crear el envío");
		},
	});
	const retryMutation = api.admin.shipment.retry.useMutation({
		onSuccess: async (result) => {
			toast.success("Envío reintentado", {
				description: `${result.internalCode} · ${result.packageCount} paquete(s) reasignado(s)`,
			});
			close();
			options?.onNewShipment?.(result.id);
			await invalidate();
		},
		onError: (error) => {
			toast.error(error.message || "No se pudo reintentar el envío");
		},
	});

	const dialogs = (
		<>
			<ShipmentDispatchDialog
				isSubmitting={dispatchMutation.isPending}
				onOpenChange={onOpenChange}
				onSubmit={() => {
					if (detail) dispatchMutation.mutate({ id: detail.id });
				}}
				open={isOpen("dispatch")}
				shipment={detail}
			/>

			<ShipmentReceiveDialog
				isSubmitting={receiveMutation.isPending}
				onOpenChange={onOpenChange}
				onSubmit={(values) => receiveMutation.mutate(values)}
				open={isOpen("receive")}
				shipment={detail}
			/>

			<ShipmentExceptionDialog
				isSubmitting={
					markDelayedMutation.isPending || markFailedMutation.isPending
				}
				onOpenChange={onOpenChange}
				onSubmit={({ reason }) => {
					if (!detail) return;
					const mutation =
						target?.command === "markFailed"
							? markFailedMutation
							: markDelayedMutation;
					mutation.mutate({ id: detail.id, reason });
				}}
				open={isOpen("markDelayed", "markFailed")}
				shipment={detail}
				target={target?.command === "markFailed" ? "failed" : "delayed"}
			/>

			<ShipmentRecoverDialog
				isSubmitting={recoverMutation.isPending}
				onOpenChange={onOpenChange}
				onSubmit={({ notes }) => {
					if (detail) recoverMutation.mutate({ id: detail.id, notes });
				}}
				open={isOpen("recover")}
				shipment={detail}
			/>

			<ShipmentDeliverDialog
				isSubmitting={deliverMutation.isPending}
				onOpenChange={onOpenChange}
				onSubmit={({ notes }) => {
					if (detail) deliverMutation.mutate({ id: detail.id, notes });
				}}
				open={isOpen("deliver")}
				shipment={detail}
			/>

			<ShipmentAddPackagesDialog
				isSubmitting={addPackagesMutation.isPending}
				onOpenChange={onOpenChange}
				onSubmit={({ packageIds }) => {
					if (detail) addPackagesMutation.mutate({ id: detail.id, packageIds });
				}}
				open={isOpen("addPackages")}
				shipment={detail}
			/>

			<ShipmentCreateEndUserDialog
				initial={create?.initial}
				isSubmitting={createEndUserMutation.isPending}
				onOpenChange={(open) => {
					if (!open) setCreate(null);
				}}
				onSubmit={(values) => createEndUserMutation.mutate(values)}
				open={create !== null}
			/>

			<ShipmentRetryDialog
				isSubmitting={retryMutation.isPending}
				onOpenChange={onOpenChange}
				onSubmit={(values) => retryMutation.mutate(values)}
				open={isOpen("retry")}
				shipment={detail}
			/>
		</>
	);

	return {
		run: (command: ShipmentCommandKey, shipmentId: number) =>
			setTarget({ command, shipmentId }),
		createEndUser: (initial?: ShipmentCreateEndUserInitial) =>
			setCreate({ initial }),
		/** The command whose detail is still loading, for a pending indicator. */
		loading: target !== null && detail === undefined ? target : null,
		dialogs,
	};
}
