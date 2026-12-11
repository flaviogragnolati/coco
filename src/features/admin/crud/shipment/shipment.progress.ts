import {
	type ProgressPosition,
	type RecordProgressModel,
	recordProgress,
} from "~/features/admin/crud/_lib/record-progress";
import type {
	DeliveryMode,
	ShipmentStatus,
	ShipmentType,
} from "~/shared/common/admin-crud/shipment.types";

const departureLabels = ["Pendiente", "Preparando", "Listo", "En tránsito"];

/**
 * Every shipment closes at `received`, but that status means a different
 * arrival per kind: the depot, the customer's door or the pickup point, where
 * the collection is then tracked package by package.
 */
function arrivalLabel(
	type: ShipmentType,
	deliveryMode: DeliveryMode | null,
): string {
	if (type === "internalTransfer") return "Recibido";
	return deliveryMode === "pickupPoint" ? "En punto de retiro" : "Entregado";
}

/**
 * `delayed` and `failed` sit on the transit step: a shipment is failed only
 * after leaving, and a delay before leaving still has the trip ahead. A
 * cancelled shipment keeps no record of how far it got, so it claims no step.
 */
const shipmentProgressPosition: Record<ShipmentStatus, ProgressPosition> = {
	pending: { step: 0 },
	preparing: { step: 1 },
	readyForDispatch: { step: 2 },
	inTransit: { step: 3 },
	received: { step: 4, done: true },
	delayed: {
		step: 3,
		outcome: { label: "Demorado", tone: "warning" },
		rest: "pending",
	},
	failed: { step: 3, outcome: { label: "Fallido", tone: "destructive" } },
	cancelled: { step: 0, outcome: { label: "Cancelado", tone: "destructive" } },
};

export function shipmentProgress(shipment: {
	status: ShipmentStatus;
	type: ShipmentType;
	deliveryMode: DeliveryMode | null;
}): RecordProgressModel {
	return recordProgress(
		[...departureLabels, arrivalLabel(shipment.type, shipment.deliveryMode)],
		shipmentProgressPosition[shipment.status],
	);
}
