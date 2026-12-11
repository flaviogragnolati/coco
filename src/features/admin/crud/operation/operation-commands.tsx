"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";

import {
	buildAnnouncedToast,
	buildAppliedToast,
} from "~/features/admin/crud/_lib/fulfillment-effects";
import { useFulfillmentInvalidation } from "~/features/admin/crud/_lib/use-fulfillment-invalidation";
import type { OperationCommandKey } from "~/shared/common/admin-crud/operation.types";
import { api } from "~/trpc/react";
import { operationDisclosures } from "./operation.effects";
import { OperationCancelDialog } from "./operation-cancel-dialog";
import { OperationCreateDialog } from "./operation-create-dialog";
import { OperationDeleteDialog } from "./operation-delete-dialog";
import { OperationRerunDialog } from "./operation-rerun-dialog";
import { OperationReviewDialog } from "./operation-review-dialog";

type OperationCommandTarget = {
	command: OperationCommandKey;
	operationId: number;
};

/**
 * The operation commands as something any screen can launch: the mutations,
 * their toasts, the target's detail and the dialogs. A screen calls `create`,
 * `review` or `run` and renders `dialogs` once.
 *
 * A command dialog opens only once the target's detail has loaded, because the
 * dialogs seed their fields from it when they open.
 */
export function useOperationCommands(options?: {
	/** A draft whose review is open from the first render. */
	initialReviewId?: number;
	/** `rerun` may produce another operation; this hands over the result's id. */
	onNewOperation?: (operationId: number) => void;
	onExecuted?: (operationId: number) => void;
	onCancelled?: (operationId: number) => void;
	onDeleted?: (operationId: number) => void;
}) {
	const [createOpen, setCreateOpen] = useState(false);
	const [reviewOperationId, setReviewOperationId] = useState<number | null>(
		options?.initialReviewId ?? null,
	);
	const [target, setTarget] = useState<OperationCommandTarget | null>(null);
	const invalidate = useFulfillmentInvalidation();

	const destinationsQuery = api.admin.destination.list.useQuery({
		includeDeleted: true,
	});

	// Shares the `getById` cache with a screen's own detail query, which
	// react-query dedupes when the two ids agree.
	const detailQuery = api.admin.operation.getById.useQuery(
		{ id: target?.operationId ?? 0 },
		{ enabled: target !== null },
	);
	const detail =
		target !== null && detailQuery.data?.id === target.operationId
			? detailQuery.data
			: undefined;
	const detailError = target !== null ? detailQuery.error : null;

	useEffect(() => {
		if (!detailError) return;
		toast.error(detailError.message || "No se pudo cargar la operación");
		setTarget(null);
	}, [detailError]);

	const close = () => setTarget(null);
	const isOpen = (command: OperationCommandKey) =>
		target !== null && detail !== undefined && target.command === command;
	const onOpenChange = (open: boolean) => {
		if (!open) close();
	};

	// Creating no longer executes: it produces a draft and hands it straight to the
	// review, which is the only path to execution (ADR 0006).
	const createMutation = api.admin.operation.createDraft.useMutation({
		onSuccess: async (operation) => {
			const { title, description } = buildAnnouncedToast(
				"Borrador creado",
				operationDisclosures.createDraft,
				{ operation },
			);
			toast.success(title, { description });
			setCreateOpen(false);
			setReviewOperationId(operation.id);
			await invalidate();
		},
		onError: (error) => {
			toast.error(error.message || "No se pudo crear el borrador");
		},
	});

	const cancelMutation = api.admin.operation.cancel.useMutation({
		// The compensation reports what it actually cancelled and reopened; the
		// consumed roll overs belong to other operations, so only the server knows.
		onSuccess: async (result) => {
			const { title, description } = buildAppliedToast(
				"Operación cancelada",
				result.applied,
			);
			toast.success(title, { description });
			close();
			options?.onCancelled?.(result.detail.id);
			await invalidate();
		},
		onError: (error) => {
			toast.error(error.message || "No se pudo cancelar la operación");
		},
	});

	const rerunMutation = api.admin.operation.rerun.useMutation({
		// `rerun` may return a *different* operation than the one acted on — the
		// selection follows the result, which is the point of the compound command.
		onSuccess: async (operation) => {
			toast.success("Operación reejecutada", {
				description: `${operation.code} · ${operation.lotCount} lote(s) · ${operation.supplierOrderCount} orden(es) · asignada ${operation.assignedQuantity} · rollover ${operation.rollOverQuantity}`,
			});
			close();
			options?.onNewOperation?.(operation.id);
			await invalidate();
		},
		onError: (error) => {
			toast.error(error.message || "No se pudo reejecutar la operación");
		},
	});

	const removeMutation = api.admin.operation.remove.useMutation({
		onSuccess: async (_result, variables) => {
			toast.success("Operación eliminada", {
				description: "La demanda que agrupaba entra en la próxima operación",
			});
			close();
			options?.onDeleted?.(variables.id);
			await invalidate();
		},
		onError: (error) => {
			toast.error(error.message || "No se pudo eliminar la operación");
		},
	});

	const dialogs = (
		<>
			<OperationCreateDialog
				destinations={destinationsQuery.data ?? []}
				isLoadingDestinations={destinationsQuery.isLoading}
				isSubmitting={createMutation.isPending}
				onOpenChange={setCreateOpen}
				onSubmit={(values) => createMutation.mutate(values)}
				open={createOpen}
			/>

			<OperationReviewDialog
				destinations={destinationsQuery.data ?? []}
				onDiscard={(id) => {
					setReviewOperationId(null);
					setTarget({ command: "delete", operationId: id });
				}}
				onExecuted={async (id) => {
					options?.onExecuted?.(id);
					await invalidate();
				}}
				onOpenChange={(open) => {
					if (!open) setReviewOperationId(null);
				}}
				open={reviewOperationId !== null}
				operationId={reviewOperationId}
			/>

			<OperationCancelDialog
				isSubmitting={cancelMutation.isPending}
				onOpenChange={onOpenChange}
				onSubmit={({ reason }) => {
					if (detail) cancelMutation.mutate({ id: detail.id, reason });
				}}
				open={isOpen("cancel")}
				operation={detail}
			/>

			<OperationRerunDialog
				destinations={destinationsQuery.data ?? []}
				isLoadingDestinations={destinationsQuery.isLoading}
				isSubmitting={rerunMutation.isPending}
				onOpenChange={onOpenChange}
				onSubmit={(values) => {
					if (detail) rerunMutation.mutate({ id: detail.id, ...values });
				}}
				open={isOpen("rerun")}
				operation={detail}
			/>

			<OperationDeleteDialog
				isSubmitting={removeMutation.isPending}
				onOpenChange={onOpenChange}
				onSubmit={() => {
					if (detail) removeMutation.mutate({ id: detail.id });
				}}
				open={isOpen("delete")}
				operation={detail}
			/>
		</>
	);

	const review = (operationId: number) => setReviewOperationId(operationId);

	return {
		create: () => setCreateOpen(true),
		review,
		run: (command: OperationCommandKey, operationId: number) => {
			// `execute` has no dialog of its own — it *is* the review.
			if (command === "execute") {
				review(operationId);
				return;
			}
			setTarget({ command, operationId });
		},
		/** The command whose detail is still loading, for a pending indicator. */
		loading: target !== null && detail === undefined ? target : null,
		dialogs,
	};
}
