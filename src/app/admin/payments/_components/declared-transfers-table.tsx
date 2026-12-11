"use client";

import { Badge } from "~/components/ui/badge";
import { NextStepButton } from "~/features/admin/crud/_components/crud-next-step";
import {
	CrudEmptyState,
	CrudErrorState,
	CrudLoadingState,
} from "~/features/admin/crud/_components/crud-state";
import { CrudTable } from "~/features/admin/crud/_components/crud-table";
import {
	paymentActionLabelMap,
	paymentActionPresentation,
} from "~/features/admin/crud/_lib/command-presentation";
import { reportedBeforeClosing } from "~/features/admin/crud/payment/payment.mappers";
import type { CrudColumn } from "~/shared/common/admin-crud/crud.types";
import type { PaymentAttemptListItem } from "~/shared/common/admin-crud/payment.types";
import { formatCurrency } from "~/shared/common/commerce.helpers";
import { BUSINESS_TZ, formatDateTimeShort } from "~/shared/common/date.helpers";
import { transferReference } from "~/shared/common/order-number";
import { api } from "~/trpc/react";

const closingDayFormatter = new Intl.DateTimeFormat("es-AR", {
	day: "2-digit",
	month: "2-digit",
	timeZone: BUSINESS_TZ,
});

/**
 * Transfers customers reported and nobody checked yet, oldest report first.
 * Each row hands its attempt over to be confirmed or rejected.
 */
export function DeclaredTransfersTable({
	search,
	onVerify,
}: {
	search: string | undefined;
	onVerify: (attempt: PaymentAttemptListItem) => void;
}) {
	const listQuery = api.admin.payment.listAttempts.useQuery({
		declaredOnly: true,
		search,
	});
	const summaryQuery = api.admin.payment.getDeclaredTransfersSummary.useQuery(
		undefined,
		{ staleTime: 60_000 },
	);
	const lastClosing = summaryQuery.data?.lastClosing ?? null;

	const columns: CrudColumn<PaymentAttemptListItem>[] = [
		{
			key: "order",
			header: "Pedido",
			cell: (item) => <span className="font-medium">#{item.userOrder.id}</span>,
		},
		{
			key: "customer",
			header: "Cliente",
			cell: (item) => (
				<span className="flex flex-col">
					<span>{item.userOrder.user.name}</span>
					<span className="text-muted-foreground text-xs">
						{item.userOrder.user.email}
					</span>
				</span>
			),
		},
		{
			key: "amount",
			header: "Monto esperado",
			cell: (item) => (
				<span className="tabular-nums">
					{formatCurrency(item.amount, item.currency)}
				</span>
			),
		},
		{
			key: "receipt",
			header: "Comprobante",
			cell: (item) => (
				<span className="break-all font-mono text-xs">
					{item.declaredReceiptReference}
				</span>
			),
		},
		{
			key: "reference",
			header: "Referencia",
			cell: (item) => (
				<span className="font-mono text-xs">
					{transferReference(item.userOrder.id)}
				</span>
			),
		},
		{
			key: "declared",
			header: "Informado",
			cell: (item) => (
				<span className="flex flex-col items-start gap-1">
					<span className="text-xs">
						{item.declaredReceiptAt
							? formatDateTimeShort(item.declaredReceiptAt)
							: "-"}
					</span>
					{lastClosing &&
					reportedBeforeClosing(item.declaredReceiptAt, lastClosing) ? (
						<Badge variant="warning">
							Antes del cierre del {closingDayFormatter.format(lastClosing)}
						</Badge>
					) : null}
				</span>
			),
		},
		{
			key: "actions",
			header: "",
			cell: (item) => (
				<NextStepButton
					action={{
						key: "verify",
						label: paymentActionLabelMap.verify,
						presentation: paymentActionPresentation.verify,
						enabled: true,
					}}
					onRun={() => onVerify(item)}
					size="sm"
				/>
			),
		},
	];

	if (listQuery.isLoading) return <CrudLoadingState />;
	if (listQuery.isError) {
		return <CrudErrorState message={listQuery.error.message} />;
	}
	if (!listQuery.data?.length) {
		return (
			<CrudEmptyState
				description="Cuando un cliente informe el comprobante de una transferencia, aparece acá para verificarla en el banco."
				title="No hay transferencias por verificar"
			/>
		);
	}

	return (
		<CrudTable
			columns={columns}
			getRowKey={(item) => item.id}
			items={listQuery.data}
		/>
	);
}
