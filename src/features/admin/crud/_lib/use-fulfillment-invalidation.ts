"use client";

import { useCallback } from "react";

import { api } from "~/trpc/react";

/**
 * Every fulfillment command moves records of the neighbouring entities too, so
 * one command drops all of their caches: a narrower list per screen is how a
 * page ends up showing a stale row after a command run somewhere else.
 */
export function useFulfillmentInvalidation() {
	const utils = api.useUtils();

	return useCallback(async () => {
		await Promise.all([
			utils.admin.shipment.invalidate(),
			utils.admin.package.invalidate(),
			utils.admin.supplierOrder.invalidate(),
			utils.admin.lot.invalidate(),
			utils.admin.operation.invalidate(),
			utils.admin.rollOver.invalidate(),
			utils.admin.payment.invalidate(),
			utils.admin.operationBoard.invalidate(),
		]);
	}, [utils]);
}
