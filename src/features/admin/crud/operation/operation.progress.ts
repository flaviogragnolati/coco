import {
	type ProgressPosition,
	type RecordProgressModel,
	recordProgress,
} from "~/features/admin/crud/_lib/record-progress";
import type { OperationStatus } from "~/shared/common/admin-crud/operation.types";
import { operationStatusLabelMap } from "./operation.mappers";

const steps = [
	operationStatusLabelMap.draft,
	"Ejecución",
	operationStatusLabelMap.completed,
] as const;

const positions: Record<OperationStatus, ProgressPosition> = {
	draft: { step: 0 },
	running: { step: 1 },
	completed: { step: 2, done: true },
	// A failed run can be rerun in place, so what it did not reach is still ahead.
	failed: {
		step: 1,
		outcome: { label: operationStatusLabelMap.failed, tone: "destructive" },
		rest: "pending",
	},
	// Only a completed operation is cancelled: it walked the whole path and was
	// then compensated.
	cancelled: {
		step: 2,
		done: true,
		outcome: { label: operationStatusLabelMap.cancelled, tone: "destructive" },
	},
};

export function operationProgress(operation: {
	status: OperationStatus;
}): RecordProgressModel {
	return recordProgress(steps, positions[operation.status]);
}
