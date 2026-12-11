import {
	type ProgressPosition,
	type RecordProgressModel,
	recordProgress,
} from "~/features/admin/crud/_lib/record-progress";
import type { SupplierOrderStatus } from "~/shared/common/admin-crud/supplier-order.types";

/** The moves of the normal path: request, confirm, dispatch, receive. */
const supplierOrderSteps = [
	"Solicitud",
	"Confirmación",
	"Despacho",
	"Recepción",
] as const;

const supplierOrderPosition: Record<SupplierOrderStatus, ProgressPosition> = {
	pending: { step: 0 },
	requested: { step: 1 },
	confirmed: { step: 2 },
	readyForReceipt: { step: 3 },
	completed: { step: 3, done: true },
	// The status does not say how far the order got; the milestones do.
	cancelled: {
		step: 0,
		outcome: { label: "Cancelada", tone: "destructive" },
	},
};

export function supplierOrderProgress(order: {
	status: SupplierOrderStatus;
	requestedAt?: Date | string | null;
	confirmedAt?: Date | string | null;
}): RecordProgressModel {
	const position = supplierOrderPosition[order.status];

	if (!position.outcome) return recordProgress(supplierOrderSteps, position);

	return recordProgress(supplierOrderSteps, {
		...position,
		step: order.confirmedAt ? 2 : order.requestedAt ? 1 : 0,
	});
}
