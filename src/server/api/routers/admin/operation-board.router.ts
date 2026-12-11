import { operationBoardSchema } from "~/schemas/admin/operation-board.schemas";
import { mapServiceError } from "~/server/api/_shared/map-service-error";
import { adminProcedure, createTRPCRouter } from "~/server/api/trpc";
import * as operationBoardService from "~/server/services/admin/operation-board.service";

export const operationBoardRouter = createTRPCRouter({
	get: adminProcedure.output(operationBoardSchema).query(async ({ ctx }) => {
		try {
			return await operationBoardService.getOperationBoard(ctx.db, {
				now: new Date(),
			});
		} catch (error) {
			mapServiceError(error);
		}
	}),
});
