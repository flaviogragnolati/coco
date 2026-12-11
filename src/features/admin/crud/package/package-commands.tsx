"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";

import {
	buildAnnouncedToast,
	buildAppliedToast,
} from "~/features/admin/crud/_lib/fulfillment-effects";
import type { CommandDisclosure } from "~/features/admin/crud/_lib/fulfillment-effects.types";
import { useFulfillmentInvalidation } from "~/features/admin/crud/_lib/use-fulfillment-invalidation";
import type { PackageCommandKey } from "~/shared/common/admin-crud/package.types";
import { api } from "~/trpc/react";
import {
	type PackageDisclosureContext,
	packageDisclosures,
} from "./package.effects";
import { PackageConfirmDeliveryDialog } from "./package-confirm-delivery-dialog";
import { PackageExceptionDialog } from "./package-exception-dialog";
import { PackageFractionateDialog } from "./package-fractionate-dialog";
import { PackagePromoteDialog } from "./package-promote-dialog";
import { PackageRecoverDialog } from "./package-recover-dialog";
import { PackageSplitDialog } from "./package-split-dialog";
import { PackageWriteOffDialog } from "./package-write-off-dialog";

type PackageCommandTarget = {
	command: PackageCommandKey;
	packageId: number;
};

/**
 * The package commands as something any screen can launch: the mutations, their
 * toasts, the target's detail and the dialogs. A screen calls `run` and renders
 * `dialogs` once.
 *
 * A dialog opens only once the target's detail has loaded, because the dialogs
 * seed their fields from it when they open.
 */
export function usePackageCommands(options?: {
	/**
	 * `fractionate` and `split` create rows the target does not describe, and can
	 * touch several sources at once; a screen showing the target should let go of it.
	 */
	onPackagesReplaced?: () => void;
}) {
	const [target, setTarget] = useState<PackageCommandTarget | null>(null);
	const invalidate = useFulfillmentInvalidation();

	const detailQuery = api.admin.package.getById.useQuery(
		{ id: target?.packageId ?? 0 },
		{ enabled: target !== null },
	);
	const detail =
		target !== null && detailQuery.data?.id === target.packageId
			? detailQuery.data
			: undefined;
	const detailError = target !== null ? detailQuery.error : null;

	useEffect(() => {
		if (!detailError) return;
		toast.error(detailError.message || "No se pudo cargar el paquete");
		setTarget(null);
	}, [detailError]);

	const close = () => setTarget(null);
	const isOpen = (...commands: PackageCommandKey[]) =>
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
		disclosure: CommandDisclosure<PackageDisclosureContext>,
		tone: "success" | "warning" | "error" = "success",
	) => ({
		onSuccess: async () => {
			const { title, description } = buildAnnouncedToast(
				successMessage,
				disclosure,
				{ pkg: detail },
			);
			toast[tone](title, { description });
			close();
			await invalidate();
		},
		onError: (error: { message: string }) => {
			toast.error(error.message || failureMessage);
		},
	});

	const writeOffMutation = api.admin.package.writeOff.useMutation({
		onSuccess: async (result) => {
			const { title, description } = buildAppliedToast(
				"Paquete dado de baja",
				result.applied,
			);
			toast.warning(title, { description });
			close();
			await invalidate();
		},
		onError: (error) => {
			toast.error(error.message || "No se pudo dar de baja el paquete");
		},
	});
	const fractionateMutation = api.admin.package.fractionate.useMutation({
		onSuccess: async (result) => {
			const { title, description } = buildAppliedToast(
				"Paquete fraccionado",
				result.applied,
			);
			toast.success(title, { description });
			close();
			options?.onPackagesReplaced?.();
			await invalidate();
		},
		onError: (error) => {
			toast.error(error.message || "No se pudo fraccionar el paquete");
		},
	});
	const promoteMutation = api.admin.package.promote.useMutation(
		commandOptions(
			"Paquete promovido a la pata de salida",
			"No se pudo promover el paquete",
			packageDisclosures.promote,
		),
	);
	const splitMutation = api.admin.package.split.useMutation({
		onSuccess: async (result) => {
			const { title, description } = buildAppliedToast(
				"Paquete dividido",
				result.applied,
			);
			toast.success(title, { description });
			close();
			options?.onPackagesReplaced?.();
			await invalidate();
		},
		onError: (error) => {
			toast.error(error.message || "No se pudo dividir el paquete");
		},
	});
	const markDelayedMutation = api.admin.package.markDelayed.useMutation(
		commandOptions(
			"Paquete marcado como demorado",
			"No se pudo demorar el paquete",
			packageDisclosures.markDelayed,
			"warning",
		),
	);
	const markFailedMutation = api.admin.package.markFailed.useMutation(
		commandOptions(
			"Paquete marcado como fallido",
			"No se pudo marcar el paquete como fallido",
			packageDisclosures.markFailed,
			"error",
		),
	);
	const confirmDeliveryMutation = api.admin.package.confirmDelivery.useMutation(
		commandOptions(
			"Entrega confirmada",
			"No se pudo confirmar la entrega",
			packageDisclosures.confirmDelivery,
		),
	);
	const recoverMutation = api.admin.package.recover.useMutation(
		commandOptions(
			"Paquete recuperado",
			"No se pudo recuperar el paquete",
			packageDisclosures.recover,
		),
	);

	const dialogs = (
		<>
			<PackageWriteOffDialog
				isSubmitting={writeOffMutation.isPending}
				onOpenChange={onOpenChange}
				onSubmit={(values) => writeOffMutation.mutate(values)}
				open={isOpen("writeOff")}
				pkg={detail}
			/>

			<PackageFractionateDialog
				isSubmitting={fractionateMutation.isPending}
				onOpenChange={onOpenChange}
				onSubmit={(values) => fractionateMutation.mutate(values)}
				open={isOpen("fractionate")}
				pkg={detail}
			/>

			<PackagePromoteDialog
				isSubmitting={promoteMutation.isPending}
				onOpenChange={onOpenChange}
				onSubmit={({ name }) => {
					if (detail) promoteMutation.mutate({ id: detail.id, name });
				}}
				open={isOpen("promote")}
				pkg={detail}
			/>

			<PackageSplitDialog
				isSubmitting={splitMutation.isPending}
				onOpenChange={onOpenChange}
				onSubmit={(values) => splitMutation.mutate(values)}
				open={isOpen("split")}
				pkg={detail}
			/>

			<PackageExceptionDialog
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
				pkg={detail}
				target={target?.command === "markFailed" ? "failed" : "delayed"}
			/>

			<PackageConfirmDeliveryDialog
				isSubmitting={confirmDeliveryMutation.isPending}
				onOpenChange={onOpenChange}
				onSubmit={({ notes }) => {
					if (detail) confirmDeliveryMutation.mutate({ id: detail.id, notes });
				}}
				open={isOpen("confirmDelivery")}
				pkg={detail}
			/>

			<PackageRecoverDialog
				isSubmitting={recoverMutation.isPending}
				onOpenChange={onOpenChange}
				onSubmit={({ notes }) => {
					if (detail) recoverMutation.mutate({ id: detail.id, notes });
				}}
				open={isOpen("recover")}
				pkg={detail}
			/>
		</>
	);

	return {
		run: (command: PackageCommandKey, packageId: number) =>
			setTarget({ command, packageId }),
		/** The command whose detail is still loading, for a pending indicator. */
		loading: target !== null && detail === undefined ? target : null,
		dialogs,
	};
}
