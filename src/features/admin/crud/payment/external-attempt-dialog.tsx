"use client";

import { Button } from "~/components/ui/button";
import {
	DetailField,
	DetailGrid,
	DetailSection,
} from "~/features/admin/crud/_components/crud-detail";
import { CrudFormDialogShell } from "~/features/admin/crud/_components/crud-form-dialog-shell";
import type {
	PaymentAttemptListItem,
	PaymentAttemptRejectInput,
	PaymentAttemptSettleInput,
} from "~/shared/common/admin-crud/payment.types";
import { formatCurrency } from "~/shared/common/commerce.helpers";
import { formatDateTimeShort } from "~/shared/common/date.helpers";
import { formatAdminOrderLabel } from "~/shared/common/order-number";
import { ExternalAttemptActions } from "./external-attempt-actions";

/**
 * One reported transfer with its two ways out: confirm it reached the bank, or
 * reject it. The caller only opens it for a `pending` external attempt.
 */
export function ExternalAttemptDialog({
	open,
	onOpenChange,
	attempt,
	onSettle,
	isSettling,
	onReject,
	isRejecting,
}: {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	attempt: PaymentAttemptListItem | null;
	onSettle: (input: PaymentAttemptSettleInput) => void;
	isSettling: boolean;
	onReject: (input: PaymentAttemptRejectInput) => void;
	isRejecting: boolean;
}) {
	return (
		<CrudFormDialogShell
			description="Buscá la transferencia en el banco antes de confirmarla o rechazarla."
			footer={
				<Button
					onClick={() => onOpenChange(false)}
					type="button"
					variant="ghost"
				>
					Cerrar
				</Button>
			}
			onOpenChange={onOpenChange}
			open={open}
			title="Verificar transferencia"
		>
			{attempt ? (
				<div className="flex flex-col gap-3">
					<DetailSection>
						<DetailGrid columns={4}>
							<DetailField label="Pedido">
								{formatAdminOrderLabel(attempt.userOrder)}
							</DetailField>
							<DetailField hint={attempt.userOrder.user.email} label="Cliente">
								{attempt.userOrder.user.name}
							</DetailField>
							<DetailField label="Monto esperado">
								<span className="tabular-nums">
									{formatCurrency(attempt.amount, attempt.currency)}
								</span>
							</DetailField>
							<DetailField
								hint={
									attempt.declaredReceiptAt
										? `Informado el ${formatDateTimeShort(attempt.declaredReceiptAt)}`
										: "El cliente todavía no informó la transferencia"
								}
								label="Comprobante informado"
							>
								<span className="break-all font-mono">
									{attempt.declaredReceiptReference ?? "Sin informar"}
								</span>
							</DetailField>
						</DetailGrid>
					</DetailSection>
					<ExternalAttemptActions
						attempt={attempt}
						isRejecting={isRejecting}
						isSettling={isSettling}
						key={attempt.id}
						onReject={onReject}
						onSettle={onSettle}
					/>
				</div>
			) : null}
		</CrudFormDialogShell>
	);
}
