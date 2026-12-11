import type { WaitlistEntryAdmin } from "~/schemas/admin/waitlist.schemas";
import { formatDateTimeShort } from "~/shared/common/date.helpers";

const CSV_HEADER = [
	"Fecha",
	"Nombre",
	"Correo",
	"WhatsApp",
	"Habilitada",
	"Fecha de habilitación",
];

/** Quotes a field when it holds a comma, a quote or a line break. */
function csvField(value: string) {
	return /[",\r\n]/.test(value) ? `"${value.replaceAll('"', '""')}"` : value;
}

/** The waitlist as CSV, CRLF lines, in the order the panel lists it. */
export function buildWaitlistCsv(entries: readonly WaitlistEntryAdmin[]) {
	const rows = entries.map((entry) => [
		formatDateTimeShort(entry.createdAt),
		entry.name,
		entry.email,
		entry.whatsapp ?? "",
		entry.enabledAt ? "Sí" : "No",
		entry.enabledAt ? formatDateTimeShort(entry.enabledAt) : "",
	]);
	return [CSV_HEADER, ...rows]
		.map((row) => row.map(csvField).join(","))
		.join("\r\n");
}

/**
 * The number as `wa.me` wants it: digits with the country code. A local
 * Argentine number (10 digits, or 11 with the leading 0) gets 549. Null when
 * what was typed cannot be a phone, so the button is not shown.
 */
export function toWhatsappNumber(raw: string | null) {
	if (!raw) return null;
	const digits = raw.replace(/\D/g, "");
	if (digits.length < 8 || digits.length > 15) return null;
	if (raw.trim().startsWith("+") || digits.startsWith("54")) return digits;
	if (digits.length === 10) return `549${digits}`;
	if (digits.length === 11 && digits.startsWith("0"))
		return `549${digits.slice(1)}`;
	return digits;
}

export function whatsappMessage(entry: WaitlistEntryAdmin) {
	const firstName = entry.name.split(/\s+/)[0] ?? entry.name;
	return entry.enabledAt
		? `Hola ${firstName}, te escribimos de CoCo: quedaste en el primer grupo. Ya podés confirmar tu pedido entrando con Google con ${entry.email}.`
		: `Hola ${firstName}, te escribimos de CoCo por tu inscripción a la primera etapa.`;
}

export function whatsappHref(entry: WaitlistEntryAdmin) {
	const number = toWhatsappNumber(entry.whatsapp);
	if (!number) return null;
	return `https://wa.me/${number}?text=${encodeURIComponent(whatsappMessage(entry))}`;
}
