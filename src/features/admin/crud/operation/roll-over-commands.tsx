"use client";

import { useRef, useState } from "react";
import { toast } from "sonner";

import { api } from "~/trpc/react";
import { RollOverResolveDialog } from "./roll-over-resolve-dialog";

/** What the dialog shows of a roll over; list rows and operation detail rows both fit. */
type RollOverRow = { quantity: string; cartItem: { code: string } };

type RollOverResolveTarget = {
	id: number;
	quantity: string;
	cartItemCode: string;
};

const pageSize = 100;

/**
 * Resolving a roll over as something any screen can launch. A screen calls
 * `resolve` and renders `dialogs` once.
 *
 * The dialog opens only once the roll over's data is known. A caller that has
 * the row passes it; otherwise it is looked up among the open roll overs, the
 * only ones that can be resolved.
 */
export function useRollOverCommands() {
	const utils = api.useUtils();
	const [target, setTarget] = useState<RollOverResolveTarget | null>(null);
	const [loadingId, setLoadingId] = useState<number | null>(null);
	// A later `resolve` supersedes a lookup still in flight.
	const request = useRef(0);

	// There is no roll over `getById`, so the lookup pages through the list.
	const findOpenRollOver = async (rollOverId: number) => {
		for (let page = 1; ; page++) {
			const result = await utils.admin.rollOver.list.fetch({
				page,
				pageSize,
				sortDirection: "asc",
				status: "open",
			});
			const found = result.items.find((item) => item.id === rollOverId);
			if (found || page >= result.pageCount) return found;
		}
	};

	const open = (rollOverId: number, rollOver: RollOverRow) =>
		setTarget({
			id: rollOverId,
			quantity: rollOver.quantity,
			cartItemCode: rollOver.cartItem.code,
		});

	const lookUp = async (rollOverId: number) => {
		const current = ++request.current;
		setLoadingId(rollOverId);
		try {
			const found = await findOpenRollOver(rollOverId);
			if (request.current !== current) return;
			if (found) open(rollOverId, found);
			else toast.error("El rollover ya no está abierto");
		} catch (error) {
			if (request.current !== current) return;
			toast.error(
				(error instanceof Error && error.message) ||
					"No se pudo cargar el rollover",
			);
		} finally {
			if (request.current === current) setLoadingId(null);
		}
	};

	const dialogs = (
		<RollOverResolveDialog
			onOpenChange={(nextOpen) => {
				if (!nextOpen) setTarget(null);
			}}
			open={target !== null}
			rollOver={target ?? undefined}
		/>
	);

	return {
		resolve: (rollOverId: number, rollOver?: RollOverRow) => {
			if (!rollOver) {
				void lookUp(rollOverId);
				return;
			}
			request.current++;
			setLoadingId(null);
			open(rollOverId, rollOver);
		},
		/** The roll over still being looked up, for a pending indicator. */
		loading: loadingId,
		dialogs,
	};
}
