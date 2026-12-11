import { BanknoteIcon, WalletIcon } from "lucide-react";
import Link from "next/link";

import { Button } from "~/components/ui/button";
import { PAYMENT_CHOICE_PARAM } from "~/features/checkout/payment-choice-param";

/**
 * A transfer the admin could not verify. Only that attempt failed: the order
 * still waits for a payment, so the customer reports another transfer or
 * switches to Mercado Pago from the cart, which confirms again on the same
 * order (ADR 0015).
 */
export function OrderTransferRejected({ reason }: { reason: string | null }) {
	return (
		<section
			aria-labelledby="transfer-rejected-title"
			className="flex flex-col gap-3 rounded-[22px] border border-destructive/40 bg-card p-5"
		>
			<h2
				className="font-heading font-semibold text-xl"
				id="transfer-rejected-title"
			>
				No pudimos verificar tu transferencia
			</h2>
			{reason ? <p className="font-medium text-sm">{reason}</p> : null}
			<p className="text-sm">
				Tu pedido quedó guardado y sigue esperando el pago. Podés informar otra
				transferencia o pagar con Mercado Pago.
			</p>
			<div className="flex flex-wrap gap-2">
				<Button asChild variant="highlight">
					<Link href={`/cart?${PAYMENT_CHOICE_PARAM}=transferencia`}>
						<BanknoteIcon data-icon="inline-start" />
						Informar otra transferencia
					</Link>
				</Button>
				<Button asChild variant="outline">
					<Link href={`/cart?${PAYMENT_CHOICE_PARAM}=mercadopago`}>
						<WalletIcon data-icon="inline-start" />
						Pagar con Mercado Pago
					</Link>
				</Button>
			</div>
		</section>
	);
}
