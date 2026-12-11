"use client";

import {
	DownloadIcon,
	MessageCircleIcon,
	PencilIcon,
	UserPlusIcon,
} from "lucide-react";
import { useId, useState } from "react";
import { toast } from "sonner";

import { CopyIdentifierButton } from "~/components/copy-identifier-button";
import { Button } from "~/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "~/components/ui/card";
import { Checkbox } from "~/components/ui/checkbox";
import {
	Dialog,
	DialogContent,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "~/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "~/components/ui/field";
import { Input } from "~/components/ui/input";
import { Switch } from "~/components/ui/switch";
import { DateTooltip } from "~/features/admin/crud/_components/crud-cell-tooltips";
import { CrudPageShell } from "~/features/admin/crud/_components/crud-page-shell";
import {
	CrudEmptyState,
	CrudErrorState,
	CrudLoadingState,
} from "~/features/admin/crud/_components/crud-state";
import { CrudTable } from "~/features/admin/crud/_components/crud-table";
import {
	buildWaitlistCsv,
	whatsappHref,
} from "~/features/admin/waitlist/waitlist-export";
import {
	TRIAL_STAGE_SEATS,
	type WaitlistEntryAdmin,
	waitlistAddInputSchema,
	waitlistUpdateEmailInputSchema,
} from "~/schemas/admin/waitlist.schemas";
import type { CrudColumn } from "~/shared/common/admin-crud/crud.types";
import { api } from "~/trpc/react";

const pageTitle = "Primera etapa";
const pageDescription =
	"Quiénes se anotaron para las primeras compras. Mientras la etapa de prueba está activa, solo confirman pedidos los admins y las personas habilitadas: quien entra con Google con el correo habilitado.";

function downloadCsv(entries: WaitlistEntryAdmin[]) {
	const blob = new Blob([`﻿${buildWaitlistCsv(entries)}`], {
		type: "text/csv;charset=utf-8",
	});
	const url = URL.createObjectURL(blob);
	const link = document.createElement("a");
	link.href = url;
	link.download = `primera-etapa-${new Date().toISOString().slice(0, 10)}.csv`;
	link.click();
	URL.revokeObjectURL(url);
}

function TrialStageCard({
	enabled,
	canSwitch,
	enabledCount,
}: {
	enabled: boolean;
	canSwitch: boolean;
	enabledCount: number;
}) {
	const utils = api.useUtils();
	const switchId = useId();
	const mutation = api.admin.waitlist.setTrialStage.useMutation({
		onSuccess: async ({ enabled: next }) => {
			toast.success(
				next ? "Etapa de prueba activada" : "Etapa de prueba desactivada",
			);
			await utils.admin.waitlist.overview.invalidate();
		},
		onError: (error) => toast.error(error.message || "No se pudo cambiar"),
	});

	return (
		<Card>
			<CardHeader>
				<CardTitle>Etapa de prueba</CardTitle>
				<CardDescription>
					{enabled
						? "Activa: la tienda muestra la invitación y solo confirman pedidos las personas habilitadas."
						: "Apagada: cualquiera con sesión puede confirmar pedidos y no se muestra la invitación."}
					{canSwitch ? null : " Solo un superadmin la prende o la apaga."}
				</CardDescription>
			</CardHeader>
			<CardContent className="flex flex-wrap items-center justify-between gap-4">
				<label className="flex items-center gap-3 text-sm" htmlFor={switchId}>
					<Switch
						checked={enabled}
						disabled={!canSwitch || mutation.isPending}
						id={switchId}
						onCheckedChange={(checked) => mutation.mutate({ enabled: checked })}
					/>
					{enabled ? "Activa" : "Apagada"}
				</label>
				<p className="font-medium text-sm" data-testid="waitlist-enabled-count">
					Habilitadas: {enabledCount} de {TRIAL_STAGE_SEATS}
				</p>
			</CardContent>
		</Card>
	);
}

type FormErrors = Partial<Record<"name" | "email" | "whatsapp", string>>;

function errorsOf(issues: { path: PropertyKey[]; message: string }[]) {
	const errors: FormErrors = {};
	for (const issue of issues) {
		const field = issue.path[0];
		if (field === "name" || field === "email" || field === "whatsapp")
			errors[field] ??= issue.message;
	}
	return errors;
}

function AddEntryDialog({
	open,
	onOpenChange,
}: {
	open: boolean;
	onOpenChange: (open: boolean) => void;
}) {
	const utils = api.useUtils();
	const id = useId();
	const [form, setForm] = useState({ name: "", email: "", whatsapp: "" });
	const [errors, setErrors] = useState<FormErrors>({});
	const mutation = api.admin.waitlist.add.useMutation({
		onSuccess: async () => {
			toast.success("Anotado agregado");
			setForm({ name: "", email: "", whatsapp: "" });
			onOpenChange(false);
			await utils.admin.waitlist.overview.invalidate();
		},
		onError: (error) => toast.error(error.message || "No se pudo agregar"),
	});
	const update = (patch: Partial<typeof form>) => {
		setForm((current) => ({ ...current, ...patch }));
		setErrors({});
	};
	const submit = () => {
		const parsed = waitlistAddInputSchema.safeParse(form);
		if (!parsed.success) {
			setErrors(errorsOf(parsed.error.issues));
			return;
		}
		mutation.mutate(parsed.data);
	};

	return (
		<Dialog onOpenChange={onOpenChange} open={open}>
			<DialogContent className="sm:max-w-md">
				<DialogHeader>
					<DialogTitle>Agregar a mano</DialogTitle>
				</DialogHeader>
				<div className="flex flex-col gap-4">
					<Field data-invalid={errors.name ? true : undefined}>
						<FieldLabel htmlFor={`${id}-name`}>Nombre</FieldLabel>
						<Input
							id={`${id}-name`}
							onChange={(event) => update({ name: event.target.value })}
							value={form.name}
						/>
						<FieldError>{errors.name}</FieldError>
					</Field>
					<Field data-invalid={errors.email ? true : undefined}>
						<FieldLabel htmlFor={`${id}-email`}>Correo</FieldLabel>
						<Input
							id={`${id}-email`}
							onChange={(event) => update({ email: event.target.value })}
							type="email"
							value={form.email}
						/>
						<FieldError>{errors.email}</FieldError>
					</Field>
					<Field data-invalid={errors.whatsapp ? true : undefined}>
						<FieldLabel htmlFor={`${id}-whatsapp`}>
							WhatsApp (opcional)
						</FieldLabel>
						<Input
							id={`${id}-whatsapp`}
							onChange={(event) => update({ whatsapp: event.target.value })}
							type="tel"
							value={form.whatsapp}
						/>
						<FieldError>{errors.whatsapp}</FieldError>
					</Field>
				</div>
				<DialogFooter>
					<Button
						onClick={() => onOpenChange(false)}
						type="button"
						variant="outline"
					>
						Cancelar
					</Button>
					<Button disabled={mutation.isPending} onClick={submit} type="button">
						Agregar
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}

function EditEmailDialog({
	entry,
	onClose,
}: {
	entry: WaitlistEntryAdmin | null;
	onClose: () => void;
}) {
	const utils = api.useUtils();
	const id = useId();
	const [email, setEmail] = useState(entry?.email ?? "");
	const [error, setError] = useState<string | null>(null);
	const mutation = api.admin.waitlist.updateEmail.useMutation({
		onSuccess: async () => {
			toast.success("Correo actualizado");
			onClose();
			await utils.admin.waitlist.overview.invalidate();
		},
		onError: (mutationError) =>
			toast.error(mutationError.message || "No se pudo actualizar"),
	});
	if (!entry) return null;
	const submit = () => {
		const parsed = waitlistUpdateEmailInputSchema.safeParse({
			id: entry.id,
			email,
		});
		if (!parsed.success) {
			setError(parsed.error.issues[0]?.message ?? "Correo inválido");
			return;
		}
		mutation.mutate(parsed.data);
	};

	return (
		<Dialog onOpenChange={(open) => (open ? null : onClose())} open>
			<DialogContent className="sm:max-w-md">
				<DialogHeader>
					<DialogTitle>Correo de {entry.name}</DialogTitle>
				</DialogHeader>
				<Field data-invalid={error ? true : undefined}>
					<FieldLabel htmlFor={`${id}-email`}>
						El correo con el que entra con Google
					</FieldLabel>
					<Input
						id={`${id}-email`}
						onChange={(event) => {
							setEmail(event.target.value);
							setError(null);
						}}
						type="email"
						value={email}
					/>
					<FieldError>{error}</FieldError>
				</Field>
				<DialogFooter>
					<Button onClick={onClose} type="button" variant="outline">
						Cancelar
					</Button>
					<Button disabled={mutation.isPending} onClick={submit} type="button">
						Guardar
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}

function buildColumns(input: {
	onToggle: (entry: WaitlistEntryAdmin, enabled: boolean) => void;
	onEditEmail: (entry: WaitlistEntryAdmin) => void;
	pendingId: number | null;
}): CrudColumn<WaitlistEntryAdmin>[] {
	return [
		{
			key: "createdAt",
			header: "Fecha",
			cell: (entry) => (
				<DateTooltip className="text-xs" value={entry.createdAt} />
			),
		},
		{
			key: "name",
			header: "Nombre",
			className: "min-w-36",
			cell: (entry) => <span className="font-medium">{entry.name}</span>,
		},
		{
			key: "email",
			header: "Correo",
			className: "min-w-56",
			cell: (entry) => (
				<div className="flex items-center gap-1 text-xs">
					<span>{entry.email}</span>
					<CopyIdentifierButton label="el correo" value={entry.email} />
					<Button
						aria-label={`Editar el correo de ${entry.name}`}
						onClick={() => input.onEditEmail(entry)}
						size="icon-xs"
						type="button"
						variant="ghost"
					>
						<PencilIcon />
					</Button>
				</div>
			),
		},
		{
			key: "whatsapp",
			header: "WhatsApp",
			className: "min-w-40",
			cell: (entry) => {
				const href = whatsappHref(entry);
				return (
					<div className="flex flex-col items-start gap-1 text-xs">
						<span>{entry.whatsapp ?? "-"}</span>
						{href ? (
							<Button asChild size="xs" variant="outline">
								<a href={href} rel="noopener noreferrer" target="_blank">
									<MessageCircleIcon data-icon="inline-start" />
									Escribir por WhatsApp
								</a>
							</Button>
						) : null}
					</div>
				);
			},
		},
		{
			key: "enabled",
			header: "Habilitada",
			className: "min-w-36",
			cell: (entry) => (
				<div className="flex flex-col gap-1">
					<Checkbox
						aria-label={`Habilitar a ${entry.name}`}
						checked={entry.enabledAt !== null}
						disabled={input.pendingId === entry.id}
						onCheckedChange={(checked) =>
							input.onToggle(entry, checked === true)
						}
					/>
					{entry.enabledAt ? (
						<span className="text-muted-foreground text-xs">
							{entry.enabledByName ?? "Admin eliminado"} ·{" "}
							<DateTooltip value={entry.enabledAt} />
						</span>
					) : null}
				</div>
			),
		},
	];
}

export function WaitlistClient() {
	const utils = api.useUtils();
	const overviewQuery = api.admin.waitlist.overview.useQuery();
	const viewerQuery = api.admin.user.me.useQuery();
	const [addOpen, setAddOpen] = useState(false);
	const [editing, setEditing] = useState<WaitlistEntryAdmin | null>(null);
	const enableMutation = api.admin.waitlist.setEnabled.useMutation({
		onSuccess: async (entry) => {
			toast.success(
				entry.enabledAt
					? `${entry.name} puede comprar`
					: `${entry.name} ya no está habilitada`,
			);
			await utils.admin.waitlist.overview.invalidate();
		},
		onError: (error) => toast.error(error.message || "No se pudo actualizar"),
	});

	if (overviewQuery.isLoading) {
		return (
			<CrudPageShell description={pageDescription} title={pageTitle}>
				<CrudLoadingState />
			</CrudPageShell>
		);
	}
	if (overviewQuery.isError) {
		return (
			<CrudPageShell description={pageDescription} title={pageTitle}>
				<CrudErrorState message={overviewQuery.error.message} />
			</CrudPageShell>
		);
	}

	const { trialEnabled, entries } = overviewQuery.data ?? {
		trialEnabled: false,
		entries: [],
	};
	const enabledCount = entries.filter((entry) => entry.enabledAt).length;

	return (
		<CrudPageShell description={pageDescription} title={pageTitle}>
			<div className="flex flex-col gap-4">
				<TrialStageCard
					canSwitch={viewerQuery.data?.role === "superadmin"}
					enabled={trialEnabled}
					enabledCount={enabledCount}
				/>
				<div className="flex flex-wrap gap-2">
					<Button
						onClick={() => setAddOpen(true)}
						type="button"
						variant="outline"
					>
						<UserPlusIcon data-icon="inline-start" />
						Agregar a mano
					</Button>
					<Button
						disabled={entries.length === 0}
						onClick={() => downloadCsv(entries)}
						type="button"
						variant="outline"
					>
						<DownloadIcon data-icon="inline-start" />
						Exportar CSV
					</Button>
				</div>
				{entries.length === 0 ? (
					<CrudEmptyState
						description="Las inscripciones llegan desde la ventana de la tienda, mientras la etapa de prueba está activa."
						title="Todavía no se anotó nadie"
					/>
				) : (
					<CrudTable
						columns={buildColumns({
							onToggle: (entry, enabled) =>
								enableMutation.mutate({ id: entry.id, enabled }),
							onEditEmail: setEditing,
							pendingId: enableMutation.isPending
								? (enableMutation.variables?.id ?? null)
								: null,
						})}
						getRowKey={(entry) => entry.id}
						items={entries}
					/>
				)}
			</div>
			<AddEntryDialog onOpenChange={setAddOpen} open={addOpen} />
			<EditEmailDialog
				entry={editing}
				key={editing?.id ?? "none"}
				onClose={() => setEditing(null)}
			/>
		</CrudPageShell>
	);
}
