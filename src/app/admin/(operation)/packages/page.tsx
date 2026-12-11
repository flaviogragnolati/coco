import type { Metadata } from "next";
import {
	packageLegSchema,
	packageStatusSchema,
} from "~/schemas/admin/package.schemas";
import {
	type AdminSearchParams,
	detailIdParam,
	enumFilterParam,
} from "~/shared/common/admin-crud/search-params";
import { PackagesClient } from "./_components/packages-client";

export const metadata: Metadata = {
	title: "Paquetes",
};

export default async function AdminPackagesPage({
	searchParams,
}: {
	searchParams: Promise<AdminSearchParams>;
}) {
	const params = await searchParams;

	return (
		<PackagesClient
			initialDetailId={detailIdParam(params)}
			initialFilters={{
				status: enumFilterParam(
					params.status,
					packageStatusSchema.options,
					"all",
				),
				leg: enumFilterParam(params.leg, packageLegSchema.options, "all"),
			}}
		/>
	);
}
