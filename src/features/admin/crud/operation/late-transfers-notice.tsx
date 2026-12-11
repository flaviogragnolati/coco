"use client";

import { AlertTriangleIcon } from "lucide-react";
import Link from "next/link";
import { toneClasses } from "~/components/ui/tone";
import { cn } from "~/lib/utils";

/**
 * Transfers reported before the closing that no admin verified: until they
 * are, their demand stays out of the operation (ADR 0016).
 */
export function LateTransfersNotice({ count }: { count: number }) {
	if (count === 0) return null;

	return (
		<p
			className={cn(
				"flex items-start gap-2 rounded-xl p-3 text-sm",
				toneClasses.warning.soft,
				toneClasses.warning.text,
			)}
		>
			<AlertTriangleIcon
				aria-hidden="true"
				className="mt-0.5 size-4 shrink-0"
			/>
			<span>
				{count === 1
					? "1 transferencia informada antes del cierre sin verificar"
					: `${count} transferencias informadas antes del cierre sin verificar`}{" "}
				·{" "}
				<Link
					className="font-medium underline underline-offset-2"
					href="/admin/payments"
				>
					Ver
				</Link>
			</span>
		</p>
	);
}
