import {
	type ProgressPosition,
	type RecordProgressModel,
	recordProgress,
} from "~/features/admin/crud/_lib/record-progress";
import type { LotStatus } from "~/shared/common/admin-crud/lot.types";
import { lotStatusLabelMap } from "./lot.mappers";

const steps = [
	lotStatusLabelMap.pending,
	lotStatusLabelMap.assembling,
	lotStatusLabelMap.requested,
	lotStatusLabelMap.confirmed,
	lotStatusLabelMap.readyForPackaging,
	lotStatusLabelMap.completed,
] as const;

const positions: Record<LotStatus, ProgressPosition> = {
	pending: { step: 0 },
	assembling: { step: 1 },
	requested: { step: 2 },
	confirmed: { step: 3 },
	readyForPackaging: { step: 4 },
	completed: { step: 5, done: true },
	// The status does not say where the lot was when it was cancelled, so no
	// step is claimed as done.
	cancelled: {
		step: 0,
		outcome: { label: lotStatusLabelMap.cancelled, tone: "destructive" },
	},
};

export function lotProgress(lot: { status: LotStatus }): RecordProgressModel {
	return recordProgress(steps, positions[lot.status]);
}
