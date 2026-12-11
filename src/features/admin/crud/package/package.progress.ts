import {
	type ProgressPosition,
	type RecordProgressModel,
	recordProgress,
} from "~/features/admin/crud/_lib/record-progress";
import type {
	PackageLeg,
	PackageStatus,
} from "~/shared/common/admin-crud/package.types";
import { packageStatusLabelMap } from "./package.mappers";

const inboundSteps = [
	"Preparación",
	"Listo para envío",
	"En viaje al depósito",
	"En depósito",
	"Fraccionamiento",
] as const;

const outboundSteps = [
	"Preparación",
	"Listo para envío",
	"En camino",
	"Entregado",
] as const;

// The status does not record whether the disruption came before or after
// departure, so both read as stopped short of the trip. A cancelled package
// can come from any stage before it, so no step is claimed for it.
const offPath = {
	delayed: {
		step: 2,
		rest: "pending",
		outcome: { label: packageStatusLabelMap.delayed, tone: "warning" },
	},
	failed: {
		step: 2,
		outcome: { label: packageStatusLabelMap.failed, tone: "destructive" },
	},
	cancelled: {
		step: 0,
		outcome: { label: packageStatusLabelMap.cancelled, tone: "destructive" },
	},
} satisfies Partial<Record<PackageStatus, ProgressPosition>>;

const positions: Record<PackageLeg, Record<PackageStatus, ProgressPosition>> = {
	inbound: {
		pending: { step: 0 },
		packing: { step: 0 },
		readyForShipment: { step: 1 },
		inTransit: { step: 2 },
		// Arriving at the depot is not the end of an inbound package: what it
		// holds still has to be fractionated out to the customers.
		received: { step: 4 },
		...offPath,
	},
	outbound: {
		pending: { step: 0 },
		packing: { step: 0 },
		readyForShipment: { step: 1 },
		inTransit: { step: 2 },
		received: { step: 3, done: true },
		...offPath,
	},
};

const steps: Record<PackageLeg, readonly string[]> = {
	inbound: inboundSteps,
	outbound: outboundSteps,
};

/**
 * `fractionableQuantity` is only known on the detail payload. Without it a
 * received inbound package reads as still being fractionated, which is the
 * most the status alone can say.
 */
export function packageProgress(pkg: {
	status: PackageStatus;
	leg: PackageLeg;
	fractionableQuantity?: string | number;
}): RecordProgressModel {
	const position = positions[pkg.leg][pkg.status];
	const fractionated =
		pkg.leg === "inbound" &&
		pkg.status === "received" &&
		pkg.fractionableQuantity !== undefined &&
		Number(pkg.fractionableQuantity) <= 0;

	return recordProgress(
		steps[pkg.leg],
		fractionated ? { ...position, done: true } : position,
	);
}
