import type { Prisma } from "~/prisma/client";
import { declaredTransferWhere } from "~/server/services/payments/payment.data";
import { getPreviousClosing } from "~/shared/common/date.helpers";
import type { WeeklyClosingSchedule } from "~/shared/common/weekly-closing";
import { aggregableCartItemWhere } from "./operation-execution.service";

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * The window "Nueva operación" proposes (ADR 0016): up to the closing that
 * last passed, from the oldest paid demand no operation has taken yet — a
 * late transfer included — or else the closing before it. It only prefills
 * the form: the review still reads the demand of whatever window is sent
 * (ADR 0006).
 */
export function decideOperationWindow(input: {
	lastClosing: Date;
	oldestPendingPaymentAt: Date | null;
}) {
	const previousClosing = new Date(input.lastClosing.getTime() - WEEK_MS);
	const from =
		input.oldestPendingPaymentAt &&
		input.oldestPendingPaymentAt.getTime() < input.lastClosing.getTime()
			? input.oldestPendingPaymentAt
			: previousClosing;
	return { from, to: input.lastClosing };
}

export async function suggestOperationWindow(
	db: Prisma.TransactionClient,
	input: { now: Date; schedule: WeeklyClosingSchedule },
) {
	const lastClosing = getPreviousClosing(input.now, input.schedule);

	const [oldest, lateDeclaredTransfers] = await Promise.all([
		db.userTransaction.findFirst({
			where: {
				status: "completed",
				completedAt: { not: null, lte: lastClosing },
				userOrder: {
					items: { some: { sourceCartItem: aggregableCartItemWhere } },
				},
			},
			select: { completedAt: true },
			orderBy: [{ completedAt: "asc" }, { id: "asc" }],
		}),
		db.userTransaction.count({
			where: {
				...declaredTransferWhere,
				declaredReceiptAt: { lte: lastClosing },
			},
		}),
	]);

	return {
		...decideOperationWindow({
			lastClosing,
			oldestPendingPaymentAt: oldest?.completedAt ?? null,
		}),
		lateDeclaredTransfers,
	};
}
