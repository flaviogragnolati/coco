"use client";

import { FilePlusIcon, SaveIcon, SendIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { LegalMarkdown } from "~/components/legal-markdown";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
	AlertDialogTrigger,
} from "~/components/ui/alert-dialog";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "~/components/ui/card";
import { Textarea } from "~/components/ui/textarea";
import { CrudPageShell } from "~/features/admin/crud/_components/crud-page-shell";
import {
	CrudErrorState,
	CrudLoadingState,
} from "~/features/admin/crud/_components/crud-state";
import type { AdminLegalDocument } from "~/schemas/admin/legal-document.schemas";
import { formatDateTimeShort } from "~/shared/common/date.helpers";
import {
	findUnknownPlaceholders,
	LEGAL_PLACEHOLDERS,
	resolveLegalPlaceholders,
} from "~/shared/common/legal-placeholders";
import { DEFAULT_WEEKLY_CLOSING } from "~/shared/common/weekly-closing";
import { api } from "~/trpc/react";

const KIND = "terms" as const;
const pageTitle = "Términos y condiciones";
const pageDescription =
	"El texto que el cliente acepta al confirmar un pedido y que se publica en /terminos. Cada pedido guarda la versión que aceptó.";

function VersionStatus({ version }: { version: AdminLegalDocument }) {
	if (version.active) return <Badge variant="success">Vigente</Badge>;
	if (version.publishedAt === null)
		return <Badge variant="warning">Borrador</Badge>;
	return <Badge variant="secondary">Anterior</Badge>;
}

function useCustomerPreview(body: string) {
	const closingQuery = api.admin.weeklyClosing.getSettings.useQuery();
	const discountQuery = api.catalog.transferDiscount.useQuery();
	return resolveLegalPlaceholders(body, {
		schedule: closingQuery.data ?? DEFAULT_WEEKLY_CLOSING,
		transferDiscountPercent: discountQuery.data?.percent ?? null,
	});
}

function PlaceholderHelp() {
	return (
		<ul className="flex flex-wrap gap-2 text-muted-foreground text-xs">
			{LEGAL_PLACEHOLDERS.map(({ key, example }) => (
				<li className="rounded-md bg-muted px-2 py-1" key={key}>
					<code className="font-medium text-foreground">{`{${key}}`}</code> →{" "}
					{example}
				</li>
			))}
		</ul>
	);
}

function DraftEditor({
	draft,
	onSaved,
}: {
	draft: AdminLegalDocument;
	onSaved: () => Promise<void>;
}) {
	const [body, setBody] = useState(draft.body);
	// A refetch of the same draft must not throw away what is being typed.
	useEffect(() => {
		setBody(draft.body);
	}, [draft.body]);

	const saveMutation = api.admin.legalDocument.saveDraft.useMutation({
		onSuccess: async () => {
			toast.success("Borrador guardado");
			await onSaved();
		},
		onError: (error) => toast.error(error.message || "No se pudo guardar"),
	});
	const publishMutation = api.admin.legalDocument.publish.useMutation({
		onSuccess: async () => {
			toast.success(`Versión ${draft.version} publicada`);
			await onSaved();
		},
		onError: (error) => toast.error(error.message || "No se pudo publicar"),
	});

	const preview = useCustomerPreview(body);
	const unknown = findUnknownPlaceholders(body);
	const dirty = body !== draft.body;
	const empty = body.trim() === "";
	const busy = saveMutation.isPending || publishMutation.isPending;

	return (
		<Card>
			<CardHeader>
				<CardTitle>Borrador de la versión {draft.version}</CardTitle>
				<CardDescription>
					Markdown: # para títulos, **negrita**, listas con 1. o -. Los campos
					entre llaves se completan con la configuración actual.
				</CardDescription>
			</CardHeader>
			<CardContent className="flex flex-col gap-4">
				<PlaceholderHelp />
				<div className="grid gap-4 lg:grid-cols-2">
					<Textarea
						aria-label="Texto del borrador"
						className="min-h-[28rem] font-mono text-xs/relaxed"
						onChange={(event) => setBody(event.target.value)}
						value={body}
					/>
					<div className="max-h-[36rem] overflow-y-auto rounded-2xl bg-muted/50 p-4">
						<p className="mb-3 font-medium text-muted-foreground text-xs uppercase">
							Así lo ve el cliente hoy
						</p>
						<LegalMarkdown text={preview} />
					</div>
				</div>
				{unknown.length > 0 ? (
					<p className="text-destructive text-sm" role="alert">
						Estos campos no existen:{" "}
						{unknown.map((key) => `{${key}}`).join(", ")}.
					</p>
				) : null}
				<div className="flex flex-wrap gap-2">
					<Button
						disabled={busy || !dirty || empty || unknown.length > 0}
						onClick={() => saveMutation.mutate({ id: draft.id, body })}
						variant="outline"
					>
						<SaveIcon data-icon="inline-start" />
						Guardar borrador
					</Button>
					<AlertDialog>
						<AlertDialogTrigger asChild>
							<Button
								disabled={busy || dirty || empty || unknown.length > 0}
								variant="highlight"
							>
								<SendIcon data-icon="inline-start" />
								Publicar versión {draft.version}
							</Button>
						</AlertDialogTrigger>
						<AlertDialogContent>
							<AlertDialogHeader>
								<AlertDialogTitle>
									¿Publicás la versión {draft.version}?
								</AlertDialogTitle>
								<AlertDialogDescription>
									Reemplaza a la vigente en /terminos y en el checkout. Quien
									esté confirmando con la anterior tiene que volver a
									aceptarlos. Una versión publicada ya no se edita.
								</AlertDialogDescription>
							</AlertDialogHeader>
							<AlertDialogFooter>
								<AlertDialogCancel>Volver</AlertDialogCancel>
								<AlertDialogAction
									onClick={() => publishMutation.mutate({ id: draft.id })}
								>
									Publicar
								</AlertDialogAction>
							</AlertDialogFooter>
						</AlertDialogContent>
					</AlertDialog>
				</div>
				{dirty ? (
					<p className="text-muted-foreground text-xs">
						Guardá el borrador antes de publicarlo.
					</p>
				) : null}
			</CardContent>
		</Card>
	);
}

function PublishedVersion({ version }: { version: AdminLegalDocument }) {
	const preview = useCustomerPreview(version.body);
	return (
		<Card>
			<CardHeader>
				<CardTitle>Versión {version.version}</CardTitle>
				<CardDescription>
					{version.publishedAt
						? `Publicada el ${formatDateTimeShort(version.publishedAt)}. Solo lectura: para cambiarla, creá un borrador nuevo.`
						: "Borrador sin publicar."}
				</CardDescription>
			</CardHeader>
			<CardContent>
				<LegalMarkdown text={preview} />
			</CardContent>
		</Card>
	);
}

export function LegalDocumentClient() {
	const utils = api.useUtils();
	const versionsQuery = api.admin.legalDocument.list.useQuery({ kind: KIND });
	const viewerQuery = api.admin.user.me.useQuery();
	const canEdit = viewerQuery.data?.role === "superadmin";
	const [selectedId, setSelectedId] = useState<number | null>(null);

	const refresh = () => utils.admin.legalDocument.list.invalidate();
	const createMutation = api.admin.legalDocument.createDraft.useMutation({
		onSuccess: async (draft) => {
			setSelectedId(draft.id);
			await refresh();
		},
		onError: (error) =>
			toast.error(error.message || "No se pudo crear el borrador"),
	});

	if (versionsQuery.isLoading) {
		return (
			<CrudPageShell description={pageDescription} title={pageTitle}>
				<CrudLoadingState />
			</CrudPageShell>
		);
	}
	if (versionsQuery.isError) {
		return (
			<CrudPageShell description={pageDescription} title={pageTitle}>
				<CrudErrorState message={versionsQuery.error.message} />
			</CrudPageShell>
		);
	}

	const versions = versionsQuery.data ?? [];
	const draft = versions.find((version) => version.publishedAt === null);
	const selected =
		versions.find((version) => version.id === selectedId) ??
		draft ??
		versions.find((version) => version.active) ??
		versions[0];

	return (
		<CrudPageShell description={pageDescription} title={pageTitle}>
			<div className="grid gap-4 lg:grid-cols-[16rem_1fr]">
				<Card>
					<CardHeader>
						<CardTitle>Versiones</CardTitle>
						{canEdit ? null : (
							<CardDescription>Solo un superadmin las edita.</CardDescription>
						)}
					</CardHeader>
					<CardContent className="flex flex-col gap-2">
						{versions.length === 0 ? (
							<p className="text-muted-foreground text-sm">
								Todavía no hay ninguna versión: el checkout no deja confirmar
								hasta publicar una.
							</p>
						) : null}
						<ul className="flex flex-col gap-1">
							{versions.map((version) => (
								<li key={version.id}>
									<button
										aria-current={
											version.id === selected?.id ? "true" : undefined
										}
										className="flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm hover:bg-muted aria-[current=true]:bg-muted"
										onClick={() => setSelectedId(version.id)}
										type="button"
									>
										<span className="flex flex-col">
											<span className="font-medium">
												Versión {version.version}
											</span>
											<span className="text-muted-foreground text-xs">
												{version.publishedAt
													? formatDateTimeShort(version.publishedAt)
													: `Creada ${formatDateTimeShort(version.createdAt)}`}
												{version.createdByName
													? ` · ${version.createdByName}`
													: ""}
											</span>
										</span>
										<VersionStatus version={version} />
									</button>
								</li>
							))}
						</ul>
						{canEdit && !draft ? (
							<Button
								disabled={createMutation.isPending}
								onClick={() => createMutation.mutate({ kind: KIND })}
								variant="outline"
							>
								<FilePlusIcon data-icon="inline-start" />
								Nueva versión
							</Button>
						) : null}
					</CardContent>
				</Card>

				{selected ? (
					selected.publishedAt === null && canEdit ? (
						<DraftEditor draft={selected} onSaved={refresh} />
					) : (
						<PublishedVersion version={selected} />
					)
				) : null}
			</div>
		</CrudPageShell>
	);
}
