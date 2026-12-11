"use client";

import { useState } from "react";
import { toast } from "sonner";

import { useFulfillmentInvalidation } from "~/features/admin/crud/_lib/use-fulfillment-invalidation";
import type { PaymentAttemptListItem } from "~/shared/common/admin-crud/payment.types";
import { api } from "~/trpc/react";
import { ExternalAttemptDialog } from "./external-attempt-dialog";

/**
 * Verifying a reported transfer as something any screen can launch: the settle
 * and reject mutations, their toasts and the dialog. A screen calls `settle`
 * and renders `dialogs` once.
 */
export function usePaymentCommands() {
	const [attempt, setAttempt] = useState<PaymentAttemptListItem | null>(null);
	const invalidate = useFulfillmentInvalidation();

	const settleMutation = api.admin.payment.settleExternalAttempt.useMutation({
		onError: (error) => toast.error(error.message),
		onSuccess: async () => {
			toast.success("Transferencia acreditada");
			setAttempt(null);
			await invalidate();
		},
	});
	const rejectMutation = api.admin.payment.rejectExternalAttempt.useMutation({
		onError: (error) => toast.error(error.message),
		onSuccess: async () => {
			toast.success("Transferencia rechazada");
			setAttempt(null);
			await invalidate();
		},
	});

	const dialogs = (
		<ExternalAttemptDialog
			attempt={attempt}
			isRejecting={rejectMutation.isPending}
			isSettling={settleMutation.isPending}
			onOpenChange={(open) => {
				if (!open) setAttempt(null);
			}}
			onReject={(input) => rejectMutation.mutate(input)}
			onSettle={(input) => settleMutation.mutate(input)}
			open={attempt !== null}
		/>
	);

	return {
		/** Opens the dialog for a `pending` external attempt. */
		settle: (target: PaymentAttemptListItem) => setAttempt(target),
		dialogs,
	};
}
