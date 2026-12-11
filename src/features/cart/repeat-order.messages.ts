import type { CartAddedLine } from "~/shared/common/cart.types";

export type RepeatOutcomeMessages = {
	success: string | null;
	info: string[];
	warning: string[];
};

/** The toasts that tell the customer what a repeated order added. */
export function describeRepeatOutcome(
	lines: Pick<CartAddedLine, "name" | "outcome">[],
): RepeatOutcomeMessages {
	const added = lines.filter((line) => line.outcome !== "unavailable").length;
	if (added === 0) {
		return {
			success: null,
			info: [],
			warning: ["No pudimos agregar ninguno de esos productos al carrito."],
		};
	}

	return {
		success:
			added === 1
				? "Agregamos 1 producto al carrito."
				: `Agregamos ${added} productos al carrito.`,
		info: lines
			.filter((line) => line.outcome === "adjusted")
			.map(
				(line) =>
					`Ajustamos la cantidad de ${line.name} a lo que se puede comprar hoy.`,
			),
		warning: lines
			.filter((line) => line.outcome === "unavailable")
			.map((line) => `${line.name} ya no está disponible.`),
	};
}
