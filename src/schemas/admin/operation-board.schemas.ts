import { z } from "zod";
import { decimalOutputSchema } from "~/schemas/_schema-helpers";
import {
	operationAvailableActionSchema,
	operationListItemSchema,
} from "~/schemas/admin/operation.schemas";
import {
	packageAvailableActionSchema,
	packageListItemSchema,
} from "~/schemas/admin/package.schemas";
import { paymentAttemptListItemSchema } from "~/schemas/admin/payment.schemas";
import { rollOverListItemSchema } from "~/schemas/admin/roll-over.schemas";
import {
	shipmentAvailableActionSchema,
	shipmentListItemSchema,
} from "~/schemas/admin/shipment.schemas";
import {
	supplierOrderAvailableActionSchema,
	supplierOrderListItemSchema,
} from "~/schemas/admin/supplier-order.schemas";

/**
 * A payment attempt and a roll over have no action matrix of their own, so the
 * board declares their single step here rather than leaving the UI to infer it.
 */
export const paymentBoardActionSchema = z.object({
	action: z.enum(["verify", "settle"]),
	enabled: z.boolean(),
	reason: z.string().optional(),
});

export const rollOverBoardActionSchema = z.object({
	action: z.literal("resolve"),
	enabled: z.boolean(),
	reason: z.string().optional(),
});

function pendingSchema<TRecord extends z.ZodType, TAction extends z.ZodType>(
	record: TRecord,
	action: TAction,
) {
	return z.object({
		record,
		nextStep: action.nullable(),
		others: z.array(action),
		waitingSince: z.date(),
	});
}

/** `overflow` is how many more the group holds beyond the ones it lists. */
function groupSchema<TItem extends z.ZodType>(item: TItem) {
	return z.object({
		items: z.array(item),
		overflow: z.number().int().nonnegative(),
	});
}

export const paymentPendingSchema = pendingSchema(
	paymentAttemptListItemSchema,
	paymentBoardActionSchema,
);
export const operationPendingSchema = pendingSchema(
	operationListItemSchema,
	operationAvailableActionSchema,
);
export const supplierOrderPendingSchema = pendingSchema(
	supplierOrderListItemSchema,
	supplierOrderAvailableActionSchema,
);
export const shipmentPendingSchema = pendingSchema(
	shipmentListItemSchema,
	shipmentAvailableActionSchema,
);
export const packagePendingSchema = pendingSchema(
	packageListItemSchema,
	packageAvailableActionSchema,
);
export const rollOverPendingSchema = pendingSchema(
	rollOverListItemSchema,
	rollOverBoardActionSchema,
);

const attentionReason = { reason: z.string().nullable() };

export const attentionPendingSchema = z.discriminatedUnion("kind", [
	shipmentPendingSchema.extend({
		kind: z.literal("shipment"),
		...attentionReason,
	}),
	packagePendingSchema.extend({
		kind: z.literal("package"),
		...attentionReason,
	}),
	operationPendingSchema.extend({
		kind: z.literal("operation"),
		...attentionReason,
	}),
	rollOverPendingSchema.extend({
		kind: z.literal("rollOver"),
		...attentionReason,
	}),
	// A critical diagnostic on a record that is otherwise on its normal path: the
	// record stays in its station and this row only points at what is wrong.
	z.object({
		kind: z.literal("diagnostic"),
		entity: z.enum(["operation", "supplierOrder", "shipment", "package"]),
		id: z.number().int().positive(),
		code: z.string(),
		messages: z.array(z.string()),
		waitingSince: z.date(),
	}),
]);

export const operationBoardSchema = z.object({
	generatedAt: z.date(),
	weeklyClosing: z.object({ next: z.date(), previous: z.date() }),
	stations: z.object({
		payments: z.object({
			declared: groupSchema(paymentPendingSchema),
			awaiting: groupSchema(paymentPendingSchema),
		}),
		weeklyClosing: z.object({
			paidOrderCount: z.number().int().nonnegative(),
			paidItemCount: z.number().int().nonnegative(),
			openRollOverCount: z.number().int().nonnegative(),
			openRollOverQuantity: decimalOutputSchema,
			lateDeclaredTransfers: z.number().int().nonnegative(),
			suggestedWindow: z.object({ from: z.date(), to: z.date() }),
			drafts: groupSchema(operationPendingSchema),
		}),
		supplier: groupSchema(supplierOrderPendingSchema),
		inTransit: groupSchema(shipmentPendingSchema),
		fractionation: groupSchema(packagePendingSchema),
		delivery: z.object({
			ready: groupSchema(packagePendingSchema),
			shipments: groupSchema(shipmentPendingSchema),
			awaitingCollection: groupSchema(packagePendingSchema),
		}),
	}),
	attention: groupSchema(attentionPendingSchema),
});
