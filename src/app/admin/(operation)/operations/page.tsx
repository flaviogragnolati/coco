import type { Metadata } from "next";
import { operationStatusSchema } from "~/schemas/admin/operation.schemas";
import {
	type AdminSearchParams,
	detailIdParam,
	enumFilterParam,
	reviewIdParam,
} from "~/shared/common/admin-crud/search-params";
import { OperationsClient } from "./_components/operations-client";

export const metadata: Metadata = {
	title: "Operaciones",
};

export default async function AdminOperationsOperationsPage({
	searchParams,
}: {
	searchParams: Promise<AdminSearchParams>;
}) {
	const params = await searchParams;

	return (
		<OperationsClient
			initialDetailId={detailIdParam(params)}
			initialFilters={{
				status: enumFilterParam(
					params.status,
					operationStatusSchema.options,
					"all",
				),
			}}
			initialReviewId={reviewIdParam(params)}
		/>
	);
}
