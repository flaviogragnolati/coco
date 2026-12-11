"use client";

import { AlertTriangleIcon, CheckCircle2Icon, XCircleIcon } from "lucide-react";
import { useState } from "react";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
	AlertDialogTrigger,
} from "~/components/ui/alert-dialog";
import { Button } from "~/components/ui/button";
import { Field, FieldDescription, FieldLabel } from "~/components/ui/field";
import { Input } from "~/components/ui/input";
import { Select } from "~/components/ui/select";
import { Textarea } from "~/components/ui/textarea";
import { toneClasses } from "~/components/ui/tone";
import { DetailSection } from "~/features/admin/crud/_components/crud-detail";
import { cn } from "~/lib/utils";
import type {
	PaymentAttemptListItem,
	PaymentAttemptRejectInput,
	PaymentAttemptSettleInput,
} from "~/shared/common/admin-crud/payment.types";
import { formatCurrency } from "~/shared/common/commerce.helpers";
import {
	formatDateTimeShort,
	fromDateTimeLocalValue,
	toDateTimeLocalValue,
} from "~/shared/common/date.helpers";
import { formatOrderNumber } from "~/shared/common/order-number";
import {
	buildTransferRejectionMessage,
	type TransferRejectionReason,
	transferRejectionReasonLabels,
	transferRejectionReasons,
} from "~/shared/common/transfer-rejection";

/**
 * Confirm or reject a transfer, only while the attempt is `pending`; the
 * inputs live as long as this is mounted, so the owner unmounts it after a
 * successful action (ADR 0010 — an external payment is settled by hand).
 * Confirming records when the money reached the bank, which places the demand
 * in its weekly closing (ADR 0016).
 */
export function ExternalAttemptActions({
	attempt,
	onSettle,
	isSettling,
	onReject,
	isRejecting,
}: {
	attempt: PaymentAttemptListItem;
	onSettle: (input: PaymentAttemptSettleInput) => void;
	isSettling: boolean;
	onReject: (input: PaymentAttemptRejectInput) => void;
	isRejecting: boolean;
}) {
	const isBusy = isSettling || isRejecting;

	return (
		<div className="grid gap-3 md:grid-cols-2">
			<SettleSection attempt={attempt} disabled={isBusy} onSettle={onSettle} />
			<RejectSection attempt={attempt} disabled={isBusy} onReject={onReject} />
		</div>
	);
}

function SettleSection({
	attempt,
	disabled,
	onSettle,
}: {
	attempt: PaymentAttemptListItem;
	disabled: boolean;
	onSettle: (input: PaymentAttemptSettleInput) => void;
}) {
	const [transferredAtValue, setTransferredAtValue] = useState(() =>
		toDateTimeLocalValue(attempt.declaredReceiptAt ?? new Date()),
	);
	const [receiptReference, setReceiptReference] = useState(
		attempt.declaredReceiptReference ?? "",
	);
	const [note, setNote] = useState("");

	const transferredAt = transferredAtValue
		? fromDateTimeLocalValue(transferredAtValue)
		: null;
	const validDate =
		transferredAt !== null && !Number.isNaN(transferredAt.getTime());
	const inFuture = validDate && transferredAt.getTime() > Date.now();
	const beforeOrder =
		validDate && transferredAt.getTime() < attempt.createdAt.getTime();
	const ready = validDate && !inFuture && receiptReference.trim().length >= 3;
	const amount = formatCurrency(attempt.amount, attempt.currency);

	return (
		<DetailSection
			description="Buscá la transferencia en el banco. Al confirmar, el pedido pasa a preparación y no se deshace solo."
			title="Confirmar acreditación"
		>
			<Field data-invalid={inFuture || undefined}>
				<FieldLabel htmlFor={`transferred-at-${attempt.id}`}>
					Fecha y hora de la transferencia
				</FieldLabel>
				<Input
					aria-invalid={inFuture || undefined}
					id={`transferred-at-${attempt.id}`}
					max={toDateTimeLocalValue(new Date())}
					onChange={(event) => setTransferredAtValue(event.target.value)}
					type="datetime-local"
					value={transferredAtValue}
				/>
				<FieldDescription>
					{inFuture
						? "La fecha no puede ser futura."
						: "La del banco, en hora argentina. Decide en qué cierre entra la demanda."}
				</FieldDescription>
			</Field>
			{beforeOrder ? (
				<p
					className={cn(
						"flex items-start gap-2 rounded-xl p-2 text-xs",
						toneClasses.warning.soft,
						toneClasses.warning.text,
					)}
				>
					<AlertTriangleIcon aria-hidden="true" className="mt-0.5 size-3.5" />
					Es anterior al pedido ({formatDateTimeShort(attempt.createdAt)}).
					Revisá que sea esta transferencia.
				</p>
			) : null}
			<Field>
				<FieldLabel htmlFor={`receipt-${attempt.id}`}>Comprobante</FieldLabel>
				<Input
					id={`receipt-${attempt.id}`}
					onChange={(event) => setReceiptReference(event.target.value)}
					placeholder="Número del comprobante"
					value={receiptReference}
				/>
			</Field>
			<Textarea
				aria-label="Nota interna"
				onChange={(event) => setNote(event.target.value)}
				placeholder="Nota interna (opcional)"
				value={note}
			/>
			<AlertDialog>
				<AlertDialogTrigger asChild>
					<Button disabled={disabled || !ready} type="button">
						<CheckCircle2Icon data-icon="inline-start" />
						Confirmar acreditación
					</Button>
				</AlertDialogTrigger>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>
							¿Confirmás la acreditación de {amount}?
						</AlertDialogTitle>
						<AlertDialogDescription>
							{formatOrderNumber(attempt.userOrder.id)} pasa a preparación con
							la transferencia del{" "}
							{validDate ? formatDateTimeShort(transferredAt) : "-"}.
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel>Volver</AlertDialogCancel>
						<AlertDialogAction
							onClick={() => {
								if (!ready) return;
								onSettle({
									id: attempt.id,
									receiptReference: receiptReference.trim(),
									transferredAt,
									note: note.trim() || null,
								});
							}}
						>
							Confirmar
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</DetailSection>
	);
}

function RejectSection({
	attempt,
	disabled,
	onReject,
}: {
	attempt: PaymentAttemptListItem;
	disabled: boolean;
	onReject: (input: PaymentAttemptRejectInput) => void;
}) {
	const [reason, setReason] = useState<TransferRejectionReason>("notFound");
	const [detail, setDetail] = useState("");
	const trimmed = detail.trim();
	const ready = reason !== "other" || trimmed.length >= 5;
	const preview = buildTransferRejectionMessage({
		reason,
		detail: trimmed || null,
		amount: attempt.amount,
		currency: attempt.currency,
	});

	return (
		<DetailSection
			description="Solo se rechaza esta transferencia: el pedido sigue esperando el pago y el cliente ve el motivo."
			title="Rechazar"
		>
			<Field>
				<FieldLabel htmlFor={`reject-reason-${attempt.id}`}>Motivo</FieldLabel>
				<Select
					id={`reject-reason-${attempt.id}`}
					onChange={(event) =>
						setReason(event.target.value as TransferRejectionReason)
					}
					value={reason}
				>
					{transferRejectionReasons.map((value) => (
						<option key={value} value={value}>
							{transferRejectionReasonLabels[value]}
						</option>
					))}
				</Select>
			</Field>
			{reason === "other" ? (
				<Field>
					<FieldLabel htmlFor={`reject-detail-${attempt.id}`}>
						Qué le decimos al cliente
					</FieldLabel>
					<Textarea
						id={`reject-detail-${attempt.id}`}
						onChange={(event) => setDetail(event.target.value)}
						value={detail}
					/>
				</Field>
			) : null}
			<p className="text-muted-foreground text-xs">
				El cliente lee: «{preview}»
			</p>
			<Button
				className="mt-auto"
				disabled={disabled || !ready}
				onClick={() =>
					onReject({
						id: attempt.id,
						reason,
						detail: reason === "other" ? trimmed : null,
					})
				}
				type="button"
				variant="outline"
			>
				<XCircleIcon data-icon="inline-start" />
				Rechazar
			</Button>
		</DetailSection>
	);
}
