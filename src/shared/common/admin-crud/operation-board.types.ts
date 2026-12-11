import type { z } from "zod";

import type {
	attentionPendingSchema,
	operationBoardSchema,
	operationPendingSchema,
	packagePendingSchema,
	paymentBoardActionSchema,
	paymentPendingSchema,
	rollOverPendingSchema,
	shipmentPendingSchema,
	supplierOrderPendingSchema,
} from "~/schemas/admin/operation-board.schemas";

export type OperationBoard = z.output<typeof operationBoardSchema>;
export type PaymentBoardAction = z.output<typeof paymentBoardActionSchema>;
export type PaymentPending = z.output<typeof paymentPendingSchema>;
export type OperationPending = z.output<typeof operationPendingSchema>;
export type SupplierOrderPending = z.output<typeof supplierOrderPendingSchema>;
export type ShipmentPending = z.output<typeof shipmentPendingSchema>;
export type PackagePending = z.output<typeof packagePendingSchema>;
export type RollOverPending = z.output<typeof rollOverPendingSchema>;
export type AttentionPending = z.output<typeof attentionPendingSchema>;
export type BoardGroup<TItem> = { items: TItem[]; overflow: number };
