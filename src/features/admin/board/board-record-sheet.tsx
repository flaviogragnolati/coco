"use client";

import { LotDetailDialog } from "~/features/admin/crud/lot/lot-detail-dialog";
import { OperationDetailDialog } from "~/features/admin/crud/operation/operation-detail-dialog";
import { PackageDetailDialog } from "~/features/admin/crud/package/package-detail-dialog";
import { ShipmentDetailDialog } from "~/features/admin/crud/shipment/shipment-detail-dialog";
import { SupplierOrderDetailDialog } from "~/features/admin/crud/supplier-order/supplier-order-detail-dialog";
import type { AdminEntity } from "~/features/admin/shell/entity-icons";
import type { OperationCommandKey } from "~/shared/common/admin-crud/operation.types";
import type { PackageCommandKey } from "~/shared/common/admin-crud/package.types";
import type { ShipmentCommandKey } from "~/shared/common/admin-crud/shipment.types";
import type { SupplierOrderCommandKey } from "~/shared/common/admin-crud/supplier-order.types";
import { api } from "~/trpc/react";

const sheetEntities = [
	"operation",
	"supplierOrder",
	"lot",
	"package",
	"shipment",
] as const satisfies readonly AdminEntity[];

type SheetEntity = (typeof sheetEntities)[number];

export type BoardRecord = { entity: SheetEntity; id: number };

/** The entities whose detail opens over the board; the rest have a screen of their own. */
export function isSheetEntity(entity: AdminEntity): entity is SheetEntity {
	return (sheetEntities as readonly AdminEntity[]).includes(entity);
}

export type BoardRecordCommands = {
	operation: (key: OperationCommandKey, id: number) => void;
	supplierOrder: (
		key: SupplierOrderCommandKey,
		id: number,
		options?: { lotItemId?: number },
	) => void;
	package: (key: PackageCommandKey, id: number) => void;
	shipment: (key: ShipmentCommandKey, id: number) => void;
	resolveRollOver: (
		id: number,
		rollOver: { quantity: string; cartItem: { code: string } },
	) => void;
};

/**
 * The detail of whichever record the board has open. There is one sheet: a
 * reference inside it swaps the record through `onOpenRecord` instead of
 * stacking another on top.
 */
export function BoardRecordSheet({
	record,
	commands,
	onOpenRecord,
	onClose,
}: {
	record: BoardRecord | null;
	commands: BoardRecordCommands;
	onOpenRecord: (entity: AdminEntity, id: number) => void;
	onClose: () => void;
}) {
	const idOf = (entity: SheetEntity) =>
		record?.entity === entity ? record.id : null;
	const input = (entity: SheetEntity) => ({ id: idOf(entity) ?? 0 });
	const enabled = (entity: SheetEntity) => ({ enabled: idOf(entity) !== null });

	const operation = api.admin.operation.getById.useQuery(
		input("operation"),
		enabled("operation"),
	);
	const supplierOrder = api.admin.supplierOrder.getById.useQuery(
		input("supplierOrder"),
		enabled("supplierOrder"),
	);
	const lot = api.admin.lot.getById.useQuery(input("lot"), enabled("lot"));
	const pkg = api.admin.package.getById.useQuery(
		input("package"),
		enabled("package"),
	);
	const shipment = api.admin.shipment.getById.useQuery(
		input("shipment"),
		enabled("shipment"),
	);

	const frame = (entity: SheetEntity) => ({
		open: idOf(entity) !== null,
		onOpenChange: (open: boolean) => {
			if (!open) onClose();
		},
		onOpenRecord,
	});

	return (
		<>
			<OperationDetailDialog
				{...frame("operation")}
				errorMessage={operation.error?.message}
				isLoading={operation.isLoading}
				onCommand={(target, key) => commands.operation(key, target.id)}
				onResolveRollOver={(rollOver) =>
					commands.resolveRollOver(rollOver.id, rollOver)
				}
				operation={operation.data}
			/>
			<SupplierOrderDetailDialog
				{...frame("supplierOrder")}
				errorMessage={supplierOrder.error?.message}
				isLoading={supplierOrder.isLoading}
				onCommand={(key, options) => {
					const id = idOf("supplierOrder");
					if (id !== null) commands.supplierOrder(key, id, options);
				}}
				supplierOrder={supplierOrder.data}
			/>
			<LotDetailDialog
				{...frame("lot")}
				errorMessage={lot.error?.message}
				isLoading={lot.isLoading}
				lot={lot.data}
			/>
			<PackageDetailDialog
				{...frame("package")}
				errorMessage={pkg.error?.message}
				isLoading={pkg.isLoading}
				onAction={(key) => {
					const id = idOf("package");
					if (id !== null) commands.package(key, id);
				}}
				pkg={pkg.data}
			/>
			<ShipmentDetailDialog
				{...frame("shipment")}
				errorMessage={shipment.error?.message}
				isLoading={shipment.isLoading}
				onAction={(key) => {
					const id = idOf("shipment");
					if (id !== null) commands.shipment(key, id);
				}}
				shipment={shipment.data}
			/>
		</>
	);
}
