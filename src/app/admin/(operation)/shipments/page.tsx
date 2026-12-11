import type { Metadata } from "next";
import {
	shipmentStatusSchema,
	shipmentTypeSchema,
} from "~/schemas/admin/shipment.schemas";
import {
	type AdminSearchParams,
	detailIdParam,
	enumFilterParam,
} from "~/shared/common/admin-crud/search-params";
import { ShipmentsClient } from "./_components/shipments-client";

export const metadata: Metadata = {
	title: "Envíos",
};

export default async function AdminShipmentsPage({
	searchParams,
}: {
	searchParams: Promise<AdminSearchParams>;
}) {
	const params = await searchParams;

	return (
		<ShipmentsClient
			initialDetailId={detailIdParam(params)}
			initialFilters={{
				status: enumFilterParam(
					params.status,
					shipmentStatusSchema.options,
					"all",
				),
				type: enumFilterParam(params.type, shipmentTypeSchema.options, "all"),
			}}
		/>
	);
}
