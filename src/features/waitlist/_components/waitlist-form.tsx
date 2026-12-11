"use client";

import Link from "next/link";
import { useId, useState } from "react";

import { Button } from "~/components/ui/button";
import { Field, FieldError, FieldLabel } from "~/components/ui/field";
import { Input } from "~/components/ui/input";
import { waitlistJoinInputSchema } from "~/schemas/waitlist.schemas";
import { api } from "~/trpc/react";
import { markWaitlistJoinedHere } from "../waitlist-storage";

export const WAITLIST_COPY = {
	title: "Estamos por arrancar",
	lead: "Las primeras compras de CoCo las vamos a hacer con 30 personas de Ushuaia. Si querés ser una de ellas, anotate. Si no entrás en este primer grupo, te avisamos apenas abramos para todos.",
	submit: "Anotarme",
	dismiss: "Ahora no, solo quiero mirar",
	joined:
		"Ya estás en la lista. Te escribimos para contarte si quedaste en el primer grupo.",
	privacy: "Usamos tus datos solo para avisarte sobre CoCo.",
} as const;

type FieldName = "name" | "email" | "whatsapp";
type FormState = Record<FieldName | "website", string>;

export type WaitlistPrefill = { name: string; email: string } | null;

/** The sign-up fields; a success replaces them with the confirmation. */
export function WaitlistForm({
	prefill,
	onJoined,
	onDismiss,
	dismissLabel = WAITLIST_COPY.dismiss,
}: {
	prefill: WaitlistPrefill;
	onJoined?: () => void;
	onDismiss: () => void;
	dismissLabel?: string;
}) {
	const id = useId();
	const [form, setForm] = useState<FormState>({
		name: prefill?.name ?? "",
		email: prefill?.email ?? "",
		whatsapp: "",
		website: "",
	});
	const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});
	const [joined, setJoined] = useState(false);
	const join = api.waitlist.join.useMutation({
		onSuccess: () => {
			markWaitlistJoinedHere();
			setJoined(true);
			onJoined?.();
		},
	});

	if (joined) {
		return (
			<div className="flex flex-col gap-4">
				<p className="text-sm/relaxed" role="status">
					{WAITLIST_COPY.joined}
				</p>
				<Button onClick={onDismiss} type="button" variant="outline">
					Seguir mirando
				</Button>
			</div>
		);
	}

	const update = (patch: Partial<typeof form>) => {
		setForm((current) => ({ ...current, ...patch }));
		setErrors({});
	};

	const submit = (event: React.FormEvent) => {
		event.preventDefault();
		const parsed = waitlistJoinInputSchema.safeParse(form);
		if (!parsed.success) {
			const fieldErrors: Partial<Record<FieldName, string>> = {};
			for (const issue of parsed.error.issues) {
				const field = issue.path[0];
				if (field === "name" || field === "email" || field === "whatsapp") {
					fieldErrors[field] ??= issue.message;
				}
			}
			setErrors(fieldErrors);
			return;
		}
		join.mutate(parsed.data);
	};

	return (
		<form className="flex flex-col gap-4" noValidate onSubmit={submit}>
			<Field data-invalid={errors.name ? true : undefined}>
				<FieldLabel htmlFor={`${id}-name`}>Nombre</FieldLabel>
				<Input
					aria-invalid={errors.name ? true : undefined}
					autoComplete="name"
					id={`${id}-name`}
					onChange={(event) => update({ name: event.target.value })}
					value={form.name}
				/>
				<FieldError>{errors.name}</FieldError>
			</Field>
			<Field data-invalid={errors.email ? true : undefined}>
				<FieldLabel htmlFor={`${id}-email`}>Correo</FieldLabel>
				<Input
					aria-invalid={errors.email ? true : undefined}
					autoComplete="email"
					id={`${id}-email`}
					inputMode="email"
					onChange={(event) => update({ email: event.target.value })}
					type="email"
					value={form.email}
				/>
				<FieldError>{errors.email}</FieldError>
			</Field>
			<Field data-invalid={errors.whatsapp ? true : undefined}>
				<FieldLabel htmlFor={`${id}-whatsapp`}>WhatsApp (opcional)</FieldLabel>
				<Input
					aria-invalid={errors.whatsapp ? true : undefined}
					autoComplete="tel"
					id={`${id}-whatsapp`}
					inputMode="tel"
					onChange={(event) => update({ whatsapp: event.target.value })}
					type="tel"
					value={form.whatsapp}
				/>
				<FieldError>{errors.whatsapp}</FieldError>
			</Field>
			{/* Honeypot: off screen and out of the tab order. */}
			<input
				aria-hidden="true"
				autoComplete="off"
				className="absolute -left-[9999px] size-px opacity-0"
				name="website"
				onChange={(event) => update({ website: event.target.value })}
				tabIndex={-1}
				value={form.website}
			/>
			{join.error ? (
				<p className="text-destructive text-sm" role="alert">
					{join.error.message || "No pudimos anotarte. Probá de nuevo."}
				</p>
			) : null}
			<div className="flex flex-col gap-2">
				<Button disabled={join.isPending} type="submit" variant="highlight">
					{WAITLIST_COPY.submit}
				</Button>
				<Button onClick={onDismiss} type="button" variant="ghost">
					{dismissLabel}
				</Button>
			</div>
			<p className="text-muted-foreground text-xs">
				{WAITLIST_COPY.privacy}{" "}
				<Link className="underline underline-offset-2" href="/terminos">
					Términos y condiciones
				</Link>
			</p>
		</form>
	);
}
