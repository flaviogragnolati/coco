"use client";

import {
	CheckCircle2Icon,
	ClockIcon,
	LayersIcon,
	RefreshCcwIcon,
	SearchIcon,
	SettingsIcon,
	ShieldAlertIcon,
	ShieldCheckIcon,
	XCircleIcon,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { Button } from "~/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "~/components/ui/card";
import {
	Field,
	FieldContent,
	FieldDescription,
	FieldError,
	FieldGroup,
	FieldLabel,
} from "~/components/ui/field";
import { Input } from "~/components/ui/input";
import { Select } from "~/components/ui/select";
import { Switch } from "~/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/tabs";
import { Textarea } from "~/components/ui/textarea";
import {
	DetailEmpty,
	DetailField,
	DetailGrid,
	DetailItem,
	DetailMetrics,
	DetailSection,
	DetailSectionTitle,
} from "~/features/admin/crud/_components/crud-detail";
import { CrudPageShell } from "~/features/admin/crud/_components/crud-page-shell";
import { CrudSortToggle } from "~/features/admin/crud/_components/crud-sort-toggle";
import {
	CrudEmptyState,
	CrudErrorState,
	CrudLoadingState,
} from "~/features/admin/crud/_components/crud-state";
import { CrudStatsCards } from "~/features/admin/crud/_components/crud-stats-cards";
import { StatusChip } from "~/features/admin/crud/_components/crud-status-chip";
import { CrudTable } from "~/features/admin/crud/_components/crud-table";
import { sortByDate } from "~/features/admin/crud/_lib/crud-list-sort";
import {
	formatTransferDiscountPercent,
	TransferDiscountBreakdownRows,
} from "~/features/cart/_components/transfer-total";
import { externalPaymentConfigUpdateInputSchema } from "~/schemas/admin/payment.schemas";
import type {
	CrudColumn,
	CrudSortDirection,
} from "~/shared/common/admin-crud/crud.types";
import type {
	ExternalPaymentConfig,
	ExternalPaymentSettings,
	MercadoPagoSettings,
	PaymentAttemptDetail,
	PaymentAttemptListItem,
	PaymentAttemptRejectInput,
	PaymentAttemptSettleInput,
	PaymentEventDetail,
	PaymentEventListItem,
	PaymentProviderConfig,
} from "~/shared/common/admin-crud/payment.types";
import { formatCurrency } from "~/shared/common/commerce.helpers";
import { formatDateTimeShort } from "~/shared/common/date.helpers";
import {
	formatAdminOrderLabel,
	transferReference,
} from "~/shared/common/order-number";
import { TRANSFER_DISCOUNT_MAX_PERCENT } from "~/shared/common/transfer-discount";
import { api } from "~/trpc/react";
import { DeclaredTransfersTable } from "./declared-transfers-table";
import { ExternalAttemptActions } from "./external-attempt-actions";
import {
	formatAttemptRefs,
	reconcileUnavailableReason,
	resolvePaymentStatus,
} from "./payment.mappers";

const EXTERNAL_PROVIDER = "external";

const providerFilterOptions = [
	{ value: "all", label: "Todos" },
	{ value: "mercadopago", label: "Mercado Pago" },
	{ value: EXTERNAL_PROVIDER, label: "Pago externo" },
] as const;

type ProviderFilter = (typeof providerFilterOptions)[number]["value"];

function formatDate(value: Date | null) {
	return value ? formatDateTimeShort(value) : "Sin dato";
}

function JsonBlock({ value }: { value: unknown }) {
	return (
		<pre className="max-h-72 overflow-auto rounded-xl border bg-muted/30 p-3 font-mono text-xs">
			{JSON.stringify(value, null, 2)}
		</pre>
	);
}

function PaymentStatusBadge({ status }: { status: string }) {
	return <StatusChip config={resolvePaymentStatus(status)} />;
}

function AttemptDetail({
	attempt,
	onReconcile,
	isReconciling,
	onSettle,
	isSettling,
	onReject,
	isRejecting,
}: {
	attempt: PaymentAttemptDetail | null;
	onReconcile: (id: number) => void;
	isReconciling: boolean;
	onSettle: (input: PaymentAttemptSettleInput) => void;
	isSettling: boolean;
	onReject: (input: PaymentAttemptRejectInput) => void;
	isRejecting: boolean;
}) {
	if (!attempt) return null;

	const isExternal = attempt.provider === EXTERNAL_PROVIDER;
	const reconcileUnavailable = reconcileUnavailableReason(attempt);

	return (
		<Card>
			<CardHeader>
				<CardTitle>Detalle del intento #{attempt.id}</CardTitle>
				<CardDescription>
					{formatAdminOrderLabel(attempt.userOrder)} ·{" "}
					{attempt.userOrder.user.email}
				</CardDescription>
			</CardHeader>
			<CardContent className="flex flex-col gap-4">
				{attempt.subtotalAmount &&
				attempt.transferDiscountPercent &&
				attempt.transferDiscountAmount ? (
					<DetailSection title="Monto">
						<TransferDiscountBreakdownRows
							breakdown={{
								percent: attempt.transferDiscountPercent,
								subtotal: attempt.subtotalAmount,
								discount: attempt.transferDiscountAmount,
								total: attempt.amount,
							}}
							currency={attempt.currency}
							totalLabel="A cobrar en el banco"
						/>
					</DetailSection>
				) : (
					<DetailMetrics
						columns={2}
						items={[
							{
								label: isExternal ? "A cobrar en el banco" : "Monto",
								value: formatCurrency(attempt.amount, attempt.currency),
							},
						]}
					/>
				)}
				<DetailSection title="Referencias">
					<DetailGrid columns={3}>
						<DetailField label="Clave de idempotencia">
							<span className="break-all font-mono">
								{attempt.idempotencyKey}
							</span>
						</DetailField>
						{isExternal ? (
							<>
								<DetailField
									hint={
										attempt.declaredReceiptAt
											? formatDate(attempt.declaredReceiptAt)
											: "El usuario todavía no informó la transferencia"
									}
									label="Comprobante declarado"
								>
									<span className="break-all font-mono">
										{attempt.declaredReceiptReference ?? "Sin declarar"}
									</span>
								</DetailField>
								<DetailField
									hint={
										attempt.completedAt
											? `Transferida el ${formatDate(attempt.completedAt)}`
											: `Referencia del cliente: ${transferReference(attempt.userOrder.id)}`
									}
									label="Referencia liquidada"
								>
									<span className="break-all font-mono">
										{attempt.externalTransactionId ?? "Sin dato"}
									</span>
								</DetailField>
							</>
						) : (
							<>
								<DetailField label="Preferencia">
									<span className="break-all font-mono">
										{attempt.providerPreferenceId ?? "Sin dato"}
									</span>
								</DetailField>
								<DetailField label="Pago (id de Mercado Pago)">
									<span className="break-all font-mono">
										{attempt.providerPaymentId ?? "Sin dato"}
									</span>
								</DetailField>
							</>
						)}
					</DetailGrid>
				</DetailSection>
				{attempt.failureCode ? (
					<DetailSection
						className="border-destructive/40"
						title="Falla / discrepancia"
					>
						<p className="font-medium font-mono text-destructive text-sm">
							{attempt.failureCode}
						</p>
						{attempt.failureMessage ? (
							<p className="text-destructive text-xs/relaxed">
								{attempt.failureMessage}
							</p>
						) : null}
					</DetailSection>
				) : null}
				{isExternal ? (
					attempt.status === "pending" ? (
						<ExternalAttemptActions
							attempt={attempt}
							isRejecting={isRejecting}
							isSettling={isSettling}
							key={attempt.id}
							onReject={onReject}
							onSettle={onSettle}
						/>
					) : (
						<p className="text-muted-foreground text-xs">
							El intento ya no está pendiente: no admite liquidación ni rechazo.
						</p>
					)
				) : (
					<div className="flex flex-col gap-2">
						<div className="flex flex-wrap gap-2">
							<Button
								disabled={isReconciling || reconcileUnavailable !== null}
								onClick={() => onReconcile(attempt.id)}
								type="button"
							>
								<RefreshCcwIcon data-icon="inline-start" />
								Reconciliar ahora
							</Button>
							{attempt.checkoutUrl ? (
								<Button asChild type="button" variant="outline">
									<a
										href={attempt.checkoutUrl}
										rel="noreferrer"
										target="_blank"
									>
										Abrir checkout
									</a>
								</Button>
							) : null}
						</div>
						{/* Visible text, not a tooltip: a disabled button emits no pointer events. */}
						{reconcileUnavailable ? (
							<p className="text-muted-foreground text-xs">
								{reconcileUnavailable}
							</p>
						) : null}
					</div>
				)}
				<div className="grid gap-3 md:grid-cols-2">
					<div className="flex flex-col gap-2">
						<DetailSectionTitle>Snapshot de la solicitud</DetailSectionTitle>
						<JsonBlock value={attempt.requestSnapshot} />
					</div>
					<div className="flex flex-col gap-2">
						<DetailSectionTitle>Snapshot de la respuesta</DetailSectionTitle>
						<JsonBlock value={attempt.responseSnapshot} />
					</div>
				</div>
				<DetailSection title="Eventos relacionados">
					{attempt.events.length === 0 ? (
						<DetailEmpty>Sin eventos</DetailEmpty>
					) : (
						<div className="grid gap-2">
							{attempt.events.map((event) => (
								<DetailItem className="grid gap-1.5 text-xs" key={event.id}>
									<div className="flex flex-wrap items-center justify-between gap-3">
										<span className="font-medium">
											<span className="font-mono">#{event.id}</span> ·{" "}
											{event.eventType ?? "sin tipo"} ·{" "}
											<span className="font-mono">
												{event.providerResourceId ?? "sin recurso"}
											</span>
										</span>
										<PaymentStatusBadge status={event.status} />
									</div>
									<span className="text-muted-foreground">
										{formatDate(event.receivedAt)} ·{" "}
										{event.signatureValid ? "firma válida" : "firma no válida"}
									</span>
									{event.lastError ? (
										<span className="text-destructive">{event.lastError}</span>
									) : null}
								</DetailItem>
							))}
						</div>
					)}
				</DetailSection>
			</CardContent>
		</Card>
	);
}

function EventDetail({
	event,
	ignoreReason,
	isIgnoring,
	isReprocessing,
	onIgnoreReasonChange,
	onIgnore,
	onReprocess,
}: {
	event: PaymentEventDetail | null;
	ignoreReason: string;
	isIgnoring: boolean;
	isReprocessing: boolean;
	onIgnoreReasonChange: (value: string) => void;
	onIgnore: (id: number) => void;
	onReprocess: (id: number) => void;
}) {
	if (!event) return null;

	return (
		<Card>
			<CardHeader>
				<CardTitle>Detalle del evento #{event.id}</CardTitle>
				<CardDescription>
					{event.eventType ?? "sin tipo"} ·{" "}
					{event.providerResourceId ?? "sin recurso"}
				</CardDescription>
			</CardHeader>
			<CardContent className="flex flex-col gap-4">
				<div className="flex flex-wrap gap-2">
					<Button
						disabled={
							isReprocessing || event.providerResourceType !== "payment"
						}
						onClick={() => onReprocess(event.id)}
						type="button"
					>
						<RefreshCcwIcon data-icon="inline-start" />
						Reprocesar
					</Button>
					<div className="flex min-w-72 flex-1 gap-2">
						<Input
							onChange={(inputEvent) =>
								onIgnoreReasonChange(inputEvent.target.value)
							}
							placeholder="Motivo para ignorar"
							value={ignoreReason}
						/>
						<Button
							disabled={isIgnoring || ignoreReason.trim().length < 5}
							onClick={() => onIgnore(event.id)}
							type="button"
							variant="outline"
						>
							Ignorar
						</Button>
					</div>
				</div>
				{event.lastError ? (
					event.status === "ignored" ? (
						<p className="text-muted-foreground text-xs">
							Motivo: {event.lastError}
						</p>
					) : (
						<p className="text-destructive text-xs">{event.lastError}</p>
					)
				) : null}
				<div className="grid gap-3 md:grid-cols-3">
					<div className="flex min-w-0 flex-col gap-2">
						<DetailSectionTitle>Parámetros (query)</DetailSectionTitle>
						<JsonBlock value={event.query} />
					</div>
					<div className="flex min-w-0 flex-col gap-2">
						<DetailSectionTitle>Encabezados (headers)</DetailSectionTitle>
						<JsonBlock value={event.headers} />
					</div>
					<div className="flex min-w-0 flex-col gap-2">
						<DetailSectionTitle>Cuerpo (payload)</DetailSectionTitle>
						<JsonBlock value={event.payload} />
					</div>
				</div>
			</CardContent>
		</Card>
	);
}

function ConfigEditor({
	config,
	onSubmit,
	isSaving,
}: {
	config: PaymentProviderConfig | undefined;
	onSubmit: (input: {
		enabled: boolean;
		mode: "sandbox" | "production";
		settings: MercadoPagoSettings;
		confirmation: string;
	}) => void;
	isSaving: boolean;
}) {
	const [enabled, setEnabled] = useState(false);
	const [mode, setMode] = useState<"sandbox" | "production">("sandbox");
	const [settings, setSettings] = useState<MercadoPagoSettings | null>(null);
	const [confirmation, setConfirmation] = useState("");

	useEffect(() => {
		if (!config) return;
		setEnabled(config.enabled);
		setMode(config.mode);
		setSettings(config.settings);
	}, [config]);

	if (!config || !settings) return <CrudLoadingState />;

	const setSetting = <K extends keyof MercadoPagoSettings>(
		key: K,
		value: MercadoPagoSettings[K],
	) =>
		setSettings((current) =>
			current ? { ...current, [key]: value } : current,
		);

	return (
		<Card>
			<CardHeader>
				<CardTitle className="flex items-center gap-2">
					<SettingsIcon />
					Configuración Mercado Pago
				</CardTitle>
				<CardDescription>
					Solo se muestran diagnósticos de secretos, nunca sus valores.
				</CardDescription>
			</CardHeader>
			<CardContent className="flex flex-col gap-5">
				<DetailSection title="Diagnóstico de secretos">
					<DetailGrid columns={3}>
						<DetailField label="Access token">
							{config.diagnostics.accessTokenConfigured
								? "Configurado"
								: "Falta"}
						</DetailField>
						<DetailField label="Webhook secret">
							{config.diagnostics.webhookSecretConfigured
								? "Configurado"
								: "Falta"}
						</DetailField>
						<DetailField label="APP_ENV">
							<span className="font-mono">{config.diagnostics.appEnv}</span>
						</DetailField>
					</DetailGrid>
				</DetailSection>
				<FieldGroup className="grid gap-3 md:grid-cols-2">
					<Field orientation="horizontal">
						<FieldContent>
							<FieldLabel>Proveedor habilitado</FieldLabel>
							<FieldDescription>
								Permite mostrar Mercado Pago en checkout.
							</FieldDescription>
						</FieldContent>
						<Switch checked={enabled} onCheckedChange={setEnabled} />
					</Field>
					<Field>
						<FieldLabel htmlFor="mp-mode">Modo</FieldLabel>
						<Select
							id="mp-mode"
							onChange={(event) =>
								setMode(event.target.value as "sandbox" | "production")
							}
							value={mode}
						>
							<option value="sandbox">Sandbox</option>
							<option value="production">Producción</option>
						</Select>
					</Field>
					<Field>
						<FieldLabel htmlFor="mp-notification">Webhook</FieldLabel>
						<Input
							id="mp-notification"
							onChange={(event) =>
								setSetting("notificationUrl", event.target.value)
							}
							value={settings.notificationUrl}
						/>
					</Field>
					<Field>
						<FieldLabel htmlFor="mp-success">URL éxito</FieldLabel>
						<Input
							id="mp-success"
							onChange={(event) =>
								setSetting("successBackUrl", event.target.value)
							}
							value={settings.successBackUrl}
						/>
					</Field>
					<Field>
						<FieldLabel htmlFor="mp-failure">URL fallo</FieldLabel>
						<Input
							id="mp-failure"
							onChange={(event) =>
								setSetting("failureBackUrl", event.target.value)
							}
							value={settings.failureBackUrl}
						/>
					</Field>
					<Field>
						<FieldLabel htmlFor="mp-pending">URL pendiente</FieldLabel>
						<Input
							id="mp-pending"
							onChange={(event) =>
								setSetting("pendingBackUrl", event.target.value)
							}
							value={settings.pendingBackUrl}
						/>
					</Field>
					<Field>
						<FieldLabel htmlFor="mp-expiration">Expiración minutos</FieldLabel>
						<Input
							id="mp-expiration"
							min={1}
							onChange={(event) =>
								setSetting(
									"preferenceExpiresInMinutes",
									Number(event.target.value),
								)
							}
							type="number"
							value={settings.preferenceExpiresInMinutes}
						/>
					</Field>
					<Field>
						<FieldLabel htmlFor="mp-statement">Descriptor</FieldLabel>
						<Input
							id="mp-statement"
							onChange={(event) =>
								setSetting("statementDescriptor", event.target.value || null)
							}
							value={settings.statementDescriptor ?? ""}
						/>
					</Field>
					<Field>
						<FieldLabel htmlFor="mp-excluded-types">Tipos excluidos</FieldLabel>
						<Textarea
							id="mp-excluded-types"
							onChange={(event) =>
								setSetting(
									"excludedPaymentTypes",
									event.target.value
										.split(",")
										.map((item) => item.trim())
										.filter(Boolean),
								)
							}
							value={settings.excludedPaymentTypes.join(", ")}
						/>
					</Field>
					<Field>
						<FieldLabel htmlFor="mp-excluded-methods">
							Métodos excluidos
						</FieldLabel>
						<Textarea
							id="mp-excluded-methods"
							onChange={(event) =>
								setSetting(
									"excludedPaymentMethods",
									event.target.value
										.split(",")
										.map((item) => item.trim())
										.filter(Boolean),
								)
							}
							value={settings.excludedPaymentMethods.join(", ")}
						/>
					</Field>
				</FieldGroup>
				<div className="grid gap-3 md:grid-cols-3">
					<Field orientation="horizontal">
						<FieldContent>
							<FieldLabel>Auto return approved</FieldLabel>
						</FieldContent>
						<Switch
							checked={settings.autoReturnApproved}
							onCheckedChange={(value) =>
								setSetting("autoReturnApproved", value)
							}
						/>
					</Field>
					<Field orientation="horizontal">
						<FieldContent>
							<FieldLabel>Binary mode</FieldLabel>
						</FieldContent>
						<Switch
							checked={settings.binaryMode}
							onCheckedChange={(value) => setSetting("binaryMode", value)}
						/>
					</Field>
					<Field orientation="horizontal">
						<FieldContent>
							<FieldLabel>Webhooks unsigned dev</FieldLabel>
						</FieldContent>
						<Switch
							checked={settings.allowUnsignedWebhooksInDevelopment}
							onCheckedChange={(value) =>
								setSetting("allowUnsignedWebhooksInDevelopment", value)
							}
						/>
					</Field>
				</div>
				<Field>
					<FieldLabel htmlFor="mp-confirmation">Confirmación</FieldLabel>
					<Input
						id="mp-confirmation"
						onChange={(event) => setConfirmation(event.target.value)}
						placeholder="CONFIRMAR"
						value={confirmation}
					/>
				</Field>
				<div className="flex justify-end">
					<Button
						disabled={isSaving}
						onClick={() => {
							if (confirmation.trim() !== "CONFIRMAR") {
								toast.error(
									'Escribí "CONFIRMAR" para aplicar cambios de configuración.',
								);
								return;
							}
							onSubmit({ enabled, mode, settings, confirmation });
						}}
						type="button"
					>
						Guardar configuración
					</Button>
				</div>
			</CardContent>
		</Card>
	);
}

type BankFieldErrors = Partial<Record<"cbu" | "alias" | "taxId", string>>;

function readBankFieldErrors(
	issues: readonly { path: readonly PropertyKey[]; message: string }[],
): BankFieldErrors {
	const errors: BankFieldErrors = {};
	for (const issue of issues) {
		const field = issue.path[1];
		if (field === "cbu" || field === "alias" || field === "taxId") {
			errors[field] ??= issue.message;
		}
	}
	return errors;
}

function ExternalConfigEditor({
	config,
	onSubmit,
	isSaving,
}: {
	config: ExternalPaymentConfig | undefined;
	onSubmit: (input: {
		enabled: boolean;
		settings: ExternalPaymentSettings;
	}) => void;
	isSaving: boolean;
}) {
	const [enabled, setEnabled] = useState(false);
	const [settings, setSettings] = useState<ExternalPaymentSettings | null>(
		null,
	);
	// Kept as typed: a number input reports "" while "7." is half written.
	const [discountDraft, setDiscountDraft] = useState("");
	const [bankErrors, setBankErrors] = useState<BankFieldErrors>({});

	useEffect(() => {
		if (!config) return;
		setEnabled(config.enabled);
		setSettings(config.settings);
		setDiscountDraft(String(config.settings.transferDiscountPercent));
	}, [config]);

	if (!config || !settings) return <CrudLoadingState />;

	// The customer copies these to their bank, so a typo is checked here, before
	// saving, with the same rules the server applies.
	const submit = () => {
		const parsed = externalPaymentConfigUpdateInputSchema.safeParse({
			enabled,
			settings,
		});
		if (!parsed.success) {
			setBankErrors(readBankFieldErrors(parsed.error.issues));
			toast.error("Revisá los datos bancarios antes de guardar.");
			return;
		}
		setBankErrors({});
		onSubmit({ enabled, settings });
	};

	const setSetting = <K extends keyof ExternalPaymentSettings>(
		key: K,
		value: ExternalPaymentSettings[K],
	) =>
		setSettings((current) =>
			current ? { ...current, [key]: value } : current,
		);

	return (
		<Card>
			<CardHeader>
				<CardTitle className="flex items-center gap-2">
					<SettingsIcon />
					Configuración pago externo
				</CardTitle>
				<CardDescription>
					Datos de transferencia que ve el usuario al elegir pago externo. Cada
					cobro lo liquida un admin a mano.
				</CardDescription>
			</CardHeader>
			<CardContent className="flex flex-col gap-5">
				<FieldGroup className="grid gap-3 md:grid-cols-2">
					<Field orientation="horizontal">
						<FieldContent>
							<FieldLabel>Proveedor habilitado</FieldLabel>
							<FieldDescription>
								Permite mostrar Pago externo en checkout.
							</FieldDescription>
						</FieldContent>
						<Switch checked={enabled} onCheckedChange={setEnabled} />
					</Field>
					<Field>
						<FieldLabel htmlFor="external-transfer-discount">
							Descuento por transferencia (%)
						</FieldLabel>
						<Input
							id="external-transfer-discount"
							max={TRANSFER_DISCOUNT_MAX_PERCENT}
							min={0}
							onChange={(event) => {
								setDiscountDraft(event.target.value);
								setSetting(
									"transferDiscountPercent",
									Number(event.target.value),
								);
							}}
							step="0.01"
							type="number"
							value={discountDraft}
						/>
						<FieldDescription>
							Se descuenta del total de los productos cuando el cliente paga por
							transferencia. 0 = sin descuento. Solo lo cambia un superadmin.
						</FieldDescription>
					</Field>
					<Field>
						<FieldLabel htmlFor="external-holder">Titular</FieldLabel>
						<Input
							id="external-holder"
							onChange={(event) =>
								setSetting("accountHolder", event.target.value)
							}
							value={settings.accountHolder}
						/>
					</Field>
					<Field>
						<FieldLabel htmlFor="external-bank">Banco</FieldLabel>
						<Input
							id="external-bank"
							onChange={(event) => setSetting("bankName", event.target.value)}
							value={settings.bankName}
						/>
					</Field>
					<Field data-invalid={Boolean(bankErrors.cbu)}>
						<FieldLabel htmlFor="external-cbu">CBU</FieldLabel>
						<Input
							aria-invalid={Boolean(bankErrors.cbu)}
							id="external-cbu"
							inputMode="numeric"
							onChange={(event) => setSetting("cbu", event.target.value.trim())}
							value={settings.cbu}
						/>
						<FieldError>{bankErrors.cbu}</FieldError>
					</Field>
					<Field data-invalid={Boolean(bankErrors.alias)}>
						<FieldLabel htmlFor="external-alias">Alias</FieldLabel>
						<Input
							aria-invalid={Boolean(bankErrors.alias)}
							id="external-alias"
							onChange={(event) =>
								setSetting("alias", event.target.value.trim() || null)
							}
							value={settings.alias ?? ""}
						/>
						<FieldError>{bankErrors.alias}</FieldError>
					</Field>
					<Field data-invalid={Boolean(bankErrors.taxId)}>
						<FieldLabel htmlFor="external-tax-id">CUIT</FieldLabel>
						<Input
							aria-invalid={Boolean(bankErrors.taxId)}
							id="external-tax-id"
							onChange={(event) =>
								setSetting("taxId", event.target.value.trim() || null)
							}
							placeholder="20-12345678-9"
							value={settings.taxId ?? ""}
						/>
						<FieldError>{bankErrors.taxId}</FieldError>
					</Field>
				</FieldGroup>
				<Field>
					<FieldLabel htmlFor="external-instructions">
						Nota adicional (opcional)
					</FieldLabel>
					<Textarea
						id="external-instructions"
						onChange={(event) =>
							setSetting("instructions", event.target.value || null)
						}
						value={settings.instructions ?? ""}
					/>
					<FieldDescription>
						Aparece debajo de los datos para transferir. La referencia del
						pedido y la fecha del cierre ya se muestran solas.
					</FieldDescription>
				</Field>
				<div className="flex justify-end">
					<Button disabled={isSaving} onClick={submit} type="button">
						Guardar configuración
					</Button>
				</div>
			</CardContent>
		</Card>
	);
}

export function PaymentsAdminClient() {
	const [search, setSearch] = useState("");
	const [selectedAttemptId, setSelectedAttemptId] = useState<number | null>(
		null,
	);
	const [selectedEventId, setSelectedEventId] = useState<number | null>(null);
	const [ignoreReason, setIgnoreReason] = useState("");
	const [providerFilter, setProviderFilter] = useState<ProviderFilter>("all");
	const [sortDirection, setSortDirection] = useState<CrudSortDirection>("desc");
	const utils = api.useUtils();

	const listInput = useMemo(
		() => ({
			// "Todos" is the absence of the filter, not an empty provider name.
			provider: providerFilter === "all" ? undefined : providerFilter,
			search: search.trim() || undefined,
		}),
		[providerFilter, search],
	);
	const attemptsQuery = api.admin.payment.listAttempts.useQuery(listInput);
	const eventsQuery = api.admin.payment.listEvents.useQuery(listInput);
	const statsQuery = api.admin.payment.getAttemptStats.useQuery();
	const configQuery = api.admin.payment.getProviderConfig.useQuery();
	const externalConfigQuery = api.admin.payment.getExternalConfig.useQuery();
	const attemptDetailQuery = api.admin.payment.getAttemptById.useQuery(
		{ id: selectedAttemptId ?? 0 },
		{ enabled: selectedAttemptId !== null },
	);
	const eventDetailQuery = api.admin.payment.getEventById.useQuery(
		{ id: selectedEventId ?? 0 },
		{ enabled: selectedEventId !== null },
	);

	// Both lists arrive unpaginated, so the toggle sorts them in memory.
	const sortedAttempts = useMemo(
		() =>
			sortByDate(
				attemptsQuery.data ?? [],
				sortDirection,
				(attempt) => attempt.createdAt,
				(attempt) => attempt.id,
			),
		[attemptsQuery.data, sortDirection],
	);
	const sortedEvents = useMemo(
		() =>
			sortByDate(
				eventsQuery.data ?? [],
				sortDirection,
				(event) => event.receivedAt,
				(event) => event.id,
			),
		[eventsQuery.data, sortDirection],
	);

	const invalidatePayments = async () => {
		await Promise.all([
			utils.admin.payment.listAttempts.invalidate(),
			utils.admin.payment.listEvents.invalidate(),
			utils.admin.payment.getAttemptStats.invalidate(),
			utils.admin.payment.getDeclaredTransfersSummary.invalidate(),
			utils.admin.payment.getAttemptById.invalidate(),
			utils.admin.payment.getEventById.invalidate(),
			utils.admin.payment.getProviderConfig.invalidate(),
			utils.admin.payment.getExternalConfig.invalidate(),
		]);
	};

	const reconcileMutation = api.admin.payment.reconcileAttempt.useMutation({
		onError: (error) => toast.error(error.message),
		onSuccess: async () => {
			toast.success("Intento reconciliado");
			await invalidatePayments();
		},
	});
	const reprocessMutation = api.admin.payment.reprocessEvent.useMutation({
		onError: (error) => toast.error(error.message),
		onSuccess: async () => {
			toast.success("Evento reprocesado");
			await invalidatePayments();
		},
	});
	const ignoreMutation = api.admin.payment.ignoreEvent.useMutation({
		onError: (error) => toast.error(error.message),
		onSuccess: async () => {
			toast.success("Evento ignorado");
			setIgnoreReason("");
			await invalidatePayments();
		},
	});
	const settleMutation = api.admin.payment.settleExternalAttempt.useMutation({
		onError: (error) => toast.error(error.message),
		onSuccess: async () => {
			toast.success("Transferencia acreditada");
			await invalidatePayments();
		},
	});
	const rejectMutation = api.admin.payment.rejectExternalAttempt.useMutation({
		onError: (error) => toast.error(error.message),
		onSuccess: async () => {
			toast.success("Transferencia rechazada");
			await invalidatePayments();
		},
	});
	const updateConfigMutation =
		api.admin.payment.updateProviderConfig.useMutation({
			onError: (error) => toast.error(error.message),
			onSuccess: async () => {
				toast.success("Configuración actualizada");
				await invalidatePayments();
			},
		});
	const updateExternalConfigMutation =
		api.admin.payment.updateExternalConfig.useMutation({
			onError: (error) => toast.error(error.message),
			onSuccess: async () => {
				toast.success("Configuración de pago externo actualizada");
				await invalidatePayments();
			},
		});

	const declaredCount =
		api.admin.payment.getDeclaredTransfersSummary.useQuery(undefined, {
			staleTime: 60_000,
		}).data?.count ?? 0;

	const attemptDetail = (
		<AttemptDetail
			attempt={attemptDetailQuery.data ?? null}
			isReconciling={reconcileMutation.isPending}
			isRejecting={rejectMutation.isPending}
			isSettling={settleMutation.isPending}
			onReconcile={(id) => reconcileMutation.mutate({ id })}
			onReject={(input) => rejectMutation.mutate(input)}
			onSettle={(input) => settleMutation.mutate(input)}
		/>
	);

	const attemptColumns: CrudColumn<PaymentAttemptListItem>[] = [
		{
			key: "order",
			header: "Pedido",
			cell: (item) => (
				<div className="flex flex-col gap-1">
					<span className="font-medium">
						{formatAdminOrderLabel(item.userOrder)}
					</span>
					<span className="text-muted-foreground text-xs">
						{item.userOrder.user.email}
					</span>
				</div>
			),
		},
		{
			key: "amount",
			header: "Monto",
			cell: (item) => (
				<span className="flex flex-col">
					<span>{formatCurrency(item.amount, item.currency)}</span>
					{item.transferDiscountPercent ? (
						<span className="text-muted-foreground text-xs">
							−{formatTransferDiscountPercent(item.transferDiscountPercent)} %
							transf.
						</span>
					) : null}
				</span>
			),
		},
		{
			key: "status",
			header: "Estado",
			cell: (item) => <PaymentStatusBadge status={item.status} />,
		},
		{
			key: "provider",
			header: "Proveedor",
			cell: (item) => (
				<span className="text-xs">
					{item.provider} · {item.providerMode ?? "sin modo"}
				</span>
			),
		},
		{
			key: "refs",
			header: "Refs",
			cell: (item) => {
				const refs = formatAttemptRefs(item);
				if (refs.length === 0) {
					return <span className="text-xs">Sin ref.</span>;
				}
				return refs.map((ref) => (
					<span className="block break-all text-xs" key={ref.label}>
						<span className="text-muted-foreground">{ref.label}:</span>{" "}
						{ref.value}
					</span>
				));
			},
		},
		{
			key: "updated",
			header: "Actualizado",
			cell: (item) => formatDate(item.updatedAt),
		},
	];

	const eventColumns: CrudColumn<PaymentEventListItem>[] = [
		{
			key: "event",
			header: "Evento",
			cell: (item) => (
				<div className="flex flex-col gap-1">
					<span className="font-medium">{item.eventType ?? "sin tipo"}</span>
					<span className="text-muted-foreground text-xs">
						{item.action ?? "sin acción"}
					</span>
				</div>
			),
		},
		{
			key: "resource",
			header: "Recurso",
			cell: (item) => (
				<span className="break-all text-xs">
					{item.providerResourceType ?? "sin tipo"} ·{" "}
					{item.providerResourceId ?? "sin id"}
				</span>
			),
		},
		{
			key: "status",
			header: "Estado",
			cell: (item) => <PaymentStatusBadge status={item.status} />,
		},
		{
			key: "signature",
			header: "Firma",
			cell: (item) => (
				<StatusChip
					config={
						item.signatureValid
							? { label: "válida", variant: "success", icon: ShieldCheckIcon }
							: {
									label: "no válida",
									variant: "destructive",
									icon: ShieldAlertIcon,
								}
					}
				/>
			),
		},
		{
			key: "attempt",
			header: "Intento",
			cell: (item) =>
				item.userTransaction ? `#${item.userTransaction.id}` : "Sin vincular",
		},
		{
			key: "received",
			header: "Recibido",
			cell: (item) => formatDate(item.receivedAt),
		},
	];

	return (
		<CrudPageShell
			description="Trazabilidad de intentos de pago, eventos de proveedor, liquidación de pagos externos y configuración de proveedores."
			title="Pagos"
		>
			{statsQuery.data ? (
				<CrudStatsCards
					stats={[
						{
							label: "Intentos",
							value: statsQuery.data.totalAttempts,
							icon: LayersIcon,
						},
						{
							label: "Pendientes",
							value: statsQuery.data.pendingAttempts,
							icon: ClockIcon,
							accent: "info",
						},
						{
							label: "Completados",
							value: statsQuery.data.completedAttempts,
							icon: CheckCircle2Icon,
							accent: "success",
						},
						{
							label: "Eventos fallidos",
							value: statsQuery.data.failedEvents,
							icon: XCircleIcon,
							accent: "destructive",
						},
					]}
				/>
			) : null}
			<div className="flex flex-col gap-3 rounded-2xl border p-3 lg:flex-row lg:items-end lg:justify-between">
				<div className="flex flex-col gap-3 lg:flex-1 lg:flex-row lg:items-end">
					<Field>
						<FieldLabel htmlFor="payment-search">Buscar</FieldLabel>
						<div className="relative">
							<SearchIcon className="pointer-events-none absolute top-1/2 left-2 size-3.5 -translate-y-1/2 text-muted-foreground" />
							<Input
								className="pl-8"
								id="payment-search"
								onChange={(event) => setSearch(event.target.value)}
								placeholder="Pedido (#226), comprobante, email, preferencia o pago"
								value={search}
							/>
						</div>
					</Field>
					<Field className="lg:max-w-56">
						<FieldLabel htmlFor="payment-provider">Proveedor</FieldLabel>
						<Select
							id="payment-provider"
							onChange={(event) =>
								setProviderFilter(event.target.value as ProviderFilter)
							}
							value={providerFilter}
						>
							{providerFilterOptions.map((option) => (
								<option key={option.value} value={option.value}>
									{option.label}
								</option>
							))}
						</Select>
					</Field>
				</div>
				<CrudSortToggle onChange={setSortDirection} value={sortDirection} />
			</div>
			<Tabs defaultValue="declared">
				<TabsList>
					<TabsTrigger value="declared">
						Transferencias por verificar
						{declaredCount ? ` (${declaredCount})` : ""}
					</TabsTrigger>
					<TabsTrigger value="attempts">Intentos</TabsTrigger>
					<TabsTrigger value="events">Eventos</TabsTrigger>
					<TabsTrigger value="config">Config</TabsTrigger>
					<TabsTrigger value="external-config">Pago externo</TabsTrigger>
				</TabsList>
				<TabsContent className="flex flex-col gap-4" value="declared">
					<DeclaredTransfersTable
						onSelect={setSelectedAttemptId}
						search={listInput.search}
					/>
					{attemptDetail}
				</TabsContent>
				<TabsContent className="flex flex-col gap-4" value="attempts">
					{attemptsQuery.isLoading ? <CrudLoadingState /> : null}
					{attemptsQuery.isError ? (
						<CrudErrorState message={attemptsQuery.error.message} />
					) : null}
					{attemptsQuery.data?.length === 0 ? (
						<CrudEmptyState
							description="Cuando checkout cree preferencias, los intentos aparecerán acá."
							title="Sin intentos de pago"
						/>
					) : null}
					{sortedAttempts.length > 0 ? (
						<CrudTable
							columns={attemptColumns}
							getRowKey={(item) => item.id}
							items={sortedAttempts}
							onRowClick={(item) => setSelectedAttemptId(item.id)}
						/>
					) : null}
					{attemptDetail}
				</TabsContent>
				<TabsContent className="flex flex-col gap-4" value="events">
					{eventsQuery.isLoading ? <CrudLoadingState /> : null}
					{eventsQuery.isError ? (
						<CrudErrorState message={eventsQuery.error.message} />
					) : null}
					{eventsQuery.data?.length === 0 ? (
						<CrudEmptyState
							description="Los webhooks recibidos se listarán en esta tabla."
							title="Sin eventos de proveedor"
						/>
					) : null}
					{sortedEvents.length > 0 ? (
						<CrudTable
							columns={eventColumns}
							getRowKey={(item) => item.id}
							items={sortedEvents}
							onRowClick={(item) => setSelectedEventId(item.id)}
						/>
					) : null}
					<EventDetail
						event={eventDetailQuery.data ?? null}
						ignoreReason={ignoreReason}
						isIgnoring={ignoreMutation.isPending}
						isReprocessing={reprocessMutation.isPending}
						onIgnore={(id) =>
							ignoreMutation.mutate({ id, reason: ignoreReason })
						}
						onIgnoreReasonChange={setIgnoreReason}
						onReprocess={(id) => reprocessMutation.mutate({ id })}
					/>
				</TabsContent>
				<TabsContent value="config">
					{configQuery.isError ? (
						<CrudErrorState message={configQuery.error.message} />
					) : (
						<ConfigEditor
							config={configQuery.data}
							isSaving={updateConfigMutation.isPending}
							onSubmit={(input) => updateConfigMutation.mutate(input)}
						/>
					)}
				</TabsContent>
				<TabsContent value="external-config">
					{externalConfigQuery.isError ? (
						<CrudErrorState message={externalConfigQuery.error.message} />
					) : (
						<ExternalConfigEditor
							config={externalConfigQuery.data}
							isSaving={updateExternalConfigMutation.isPending}
							onSubmit={(input) => updateExternalConfigMutation.mutate(input)}
						/>
					)}
				</TabsContent>
			</Tabs>
		</CrudPageShell>
	);
}
