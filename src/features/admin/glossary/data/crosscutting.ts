import type { GlossaryEntry } from "../glossary.types";
import {
	glossaryProposalFieldLabelMap,
	glossaryProposalStatusLabelMap,
} from "../glossary-proposal.mappers";

export const crosscuttingGlossaryEntries: GlossaryEntry[] = [
	// --- Conceptos -----------------------------------------------------------
	{
		slug: "concepto-conservacion-de-demanda",
		kind: "concept",
		section: "crosscutting",
		label: "Conservación de demanda",
		term: "Demand conservation",
		definition:
			"La invariante de que cada unidad de demanda pagada está siempre en exactamente un lugar activo — demanda original sin asignar, un rollover abierto o una asignación viva — o en una resolución terminal auditada.",
		aliases: ["Balance de cantidad"],
	},
	{
		slug: "concepto-linaje-de-fulfillment",
		kind: "concept",
		section: "crosscutting",
		label: "Linaje de fulfillment",
		term: "Fulfillment lineage",
		definition:
			"El camino trazable de una solicitud del cliente por agregación, abastecimiento, empaque, envío y entrega: rollovers, asignaciones a líneas de lote e ítems de orden. Los eventos de seguimiento son historia, no linaje.",
		aliases: [
			"Estado de la orden",
			"Estado del envío",
			"Eventos de seguimiento",
		],
		href: "/admin/carts",
	},
	{
		slug: "concepto-estado-operativo",
		kind: "concept",
		section: "crosscutting",
		label: "Estado operativo",
		term: "Operational state",
		definition:
			"El estado que responde dónde está la demanda dentro del abastecimiento, el empaque, el envío y la entrega.",
		aliases: ["Estado comercial", "Estado de la solicitud"],
	},
	{
		slug: "concepto-diagnostico-operativo",
		kind: "concept",
		section: "crosscutting",
		label: "Diagnóstico operativo",
		term: "Operational diagnostic",
		definition:
			"Una señal de solo lectura, con código estable y severidad, que compara registros, cantidades y estados para revelar evidencia faltante o linaje inconsistente. Nunca corrige nada.",
		aliases: ["Corrección", "Mutación", "Acción"],
		href: "/admin/lots",
	},
	{
		slug: "concepto-incidencia-de-fulfillment",
		kind: "concept",
		section: "crosscutting",
		label: "Incidencia de fulfillment",
		term: "Fulfillment exception",
		definition:
			"Una condición derivada: demanda cuyo linaje tiene un paquete o envío demorado o fallido tocando cantidad viva. Se limpia sola cuando los registros se recuperan o la cantidad se reencamina.",
		aliases: ["Incidente", "Estado de error"],
		href: "/admin/carts",
	},
	{
		slug: "concepto-estado-agregado",
		kind: "concept",
		section: "crosscutting",
		label: "Estado agregado",
		term: "Aggregate status",
		definition:
			"Un estado resumen pensado para mostrarse, recalculado desde los registros operativos vivos que lo respaldan en vez de arrastrarse en los eventos que lo movieron.",
		aliases: ["Fuente de verdad", "Prueba", "Estado transportado por eventos"],
	},
	{
		slug: "concepto-glosario",
		kind: "concept",
		section: "crosscutting",
		label: "Glosario",
		term: "Glossary",
		definition:
			"Esta referencia dentro de la app: para una palabra del dominio, cómo la llama la UI, cómo la llama el código y cómo la llama la base. Es una vista sobre datos curados a mano; la fuente canónica del lenguaje es CONTEXT.md. Sus entradas siguen siendo del código: lo único que la app escribe al lado es una propuesta de cambio (ADR 0007).",
		aliases: ["Diccionario", "Ayuda", "Documentación"],
	},
	{
		slug: "concepto-entrada-de-glosario",
		kind: "concept",
		section: "crosscutting",
		label: "Entrada de glosario",
		term: "Glossary entry",
		definition:
			"Una unidad consultable del glosario: un concepto, una entidad o un estado, con su label en español, su definición, sus apariciones y los sinónimos que este proyecto evita. Una entrada puede cubrir varias apariciones.",
		aliases: ["Término", "Definición", "Fila"],
	},
	{
		slug: "concepto-aparicion",
		kind: "concept",
		section: "crosscutting",
		label: "Aparición",
		term: "Occurrence",
		definition:
			"Un lugar concreto donde una entrada se materializa: un modelo de Prisma y su tabla, o un valor de enum y la columna que lo guarda. Es lo que hace la entrada accionable en una consola SQL.",
		aliases: ["Referencia", "Ubicación", "Mapeo"],
	},
	{
		slug: "concepto-accion-rapida",
		kind: "concept",
		section: "crosscutting",
		label: "Acción rápida",
		term: "Quick action",
		definition:
			"Un atajo del admin alcanzable desde el botón flotante en cualquier pantalla. Hoy la única abre el glosario.",
		aliases: ["Atajo", "Herramienta", "Shortcut"],
	},
	{
		slug: "concepto-propuesta-de-cambio",
		kind: "concept",
		section: "crosscutting",
		label: "Propuesta de cambio",
		term: "Glossary proposal",
		definition:
			"Un pedido registrado para renombrar o redefinir una entrada del glosario: quién lo pidió, qué parte de la entrada cuestiona, el texto propuesto y un motivo opcional. Nunca edita la entrada — aceptarlo compromete a un cambio de código en el dataset del glosario y en CONTEXT.md, y por eso tiene un estado «aplicada» propio (ADR 0007).",
		aliases: ["Sugerencia", "Pedido", "Ticket de glosario"],
	},
	{
		slug: "concepto-tutorial",
		kind: "concept",
		section: "crosscutting",
		label: "Tutorial",
		term: "Tutorial",
		definition:
			"La guía paso a paso de una compra completa por el camino feliz (catálogo, pedido, checkout, pago, Mis pedidos y seguimiento), sobre datos de ejemplo fijos y en pantallas simuladas. Nunca lee ni escribe el pedido, las direcciones, los pedidos ni los pagos reales del cliente, así que puede mostrar etapas que todavía no vivió. Tiene una versión rápida y una completa sobre las mismas escenas; en la tienda se llaman «Tutorial rápido» y «Tutorial completo» (ADR 0012).",
		aliases: ["Onboarding", "Tour", "Demo", "Recorrido"],
	},
	{
		slug: "concepto-invitacion-al-tutorial",
		kind: "concept",
		section: "crosscutting",
		label: "Invitación al tutorial",
		term: "Tutorial invitation",
		definition:
			"La oferta única y no bloqueante de empezar el tutorial que recibe un cliente con sesión en la primera página de la tienda que no sea el ingreso, el checkout ni el regreso de un pago. Cualquier respuesta, elegir una versión o «Ahora no», la cierra para ese usuario en todos sus dispositivos. El tutorial sigue disponible desde el menú de ayuda. En la tienda se titula «¿Primera vez en CoCo?».",
		aliases: ["Popup de bienvenida"],
	},

	{
		slug: "concepto-tablero-de-operacion",
		kind: "concept",
		section: "crosscutting",
		label: "Tablero de operación",
		term: "Operation board",
		definition:
			"La pantalla de inicio del admin: cada registro del flujo de fulfillment que espera una acción, agrupado por estación en el orden del proceso y con su siguiente paso. Es una vista calculada de los registros vivos y los mapas de transición; no guarda nada propio.",
		aliases: ["Dashboard", "Flujo", "Kanban", "Panel de control"],
		href: "/admin",
	},
	{
		slug: "concepto-estacion",
		kind: "concept",
		section: "crosscutting",
		label: "Estación",
		term: "Station",
		definition:
			"Una división fija del tablero de operación: un lugar del proceso donde actúa un admin. Son seis, en orden — «Pagos», «Cierre de la semana», «Proveedor», «En viaje», «Fraccionamiento» y «Entrega» — y un registro está en una de ellas o en «Requiere atención», nunca en dos. No es una etapa del recorrido, que describe lo que el cliente lee sobre un ítem.",
		aliases: ["Etapa", "Paso", "Columna", "Fase"],
		href: "/admin",
	},
	{
		slug: "concepto-pendiente",
		kind: "concept",
		section: "crosscutting",
		label: "Pendiente",
		term: "Pending item",
		definition:
			"Un registro que aparece en una estación porque hay un comando disponible sobre él en este momento. Sale de la estación cuando ese comando se ejecuta, sin que nadie lo marque como hecho.",
		aliases: ["Tarea", "Ticket", "To-do"],
		href: "/admin",
	},
	{
		slug: "concepto-siguiente-paso",
		kind: "concept",
		section: "crosscutting",
		label: "Siguiente paso",
		term: "Next step",
		definition:
			"El único comando del camino normal que se destaca para un registro, en el tablero de operación, en las listas y en su detalle, elegido entre sus acciones disponibles por una prioridad declarada. Los demás comandos siguen al alcance como «Otras acciones».",
		aliases: ["Acción principal", "CTA", "Acción sugerida"],
	},
	{
		slug: "concepto-requiere-atencion",
		kind: "concept",
		section: "crosscutting",
		label: "Requiere atención",
		term: "Attention block",
		definition:
			"La parte del tablero de operación para los registros que salieron del camino normal y necesitan una decisión: envíos y paquetes demorados o fallidos, operaciones fallidas, rollovers abiertos que las últimas operaciones no tomaron y cualquier diagnóstico operativo crítico. Las advertencias y los rollovers recientes quedan afuera.",
		aliases: ["Excepciones", "Alertas", "Incidencias"],
		href: "/admin",
	},
	{
		slug: "concepto-familia-de-accion",
		kind: "concept",
		section: "crosscutting",
		label: "Familia de acción",
		term: "Action family",
		definition:
			"La clase de presentación de un comando, fija por comando y mostrada igual en todo el admin con su ícono y su estilo de botón. Son cinco: avanzar (mueve el registro por el camino normal), remediar (devuelve al camino un registro que salió), excepción (lo saca del camino), destructiva (cancela o da de baja) y neutra (reorganiza sin cambiar de etapa). Es solo presentación: la disponibilidad y el siguiente paso salen de los mapas de transición.",
		aliases: ["Tipo de acción", "Categoría", "Severidad"],
	},

	// --- Entidades -----------------------------------------------------------
	{
		slug: "entidad-log-de-auditoria",
		kind: "entity",
		section: "crosscutting",
		label: "Log de auditoría",
		definition:
			"El registro de quién hizo qué sobre qué entidad, con el antes y el después. Es donde vive el historial que los estados vivos pisan.",
		occurrences: [{ code: "AuditLog", db: "audit_log" }],
	},
	{
		slug: "entidad-outbox-de-eventos",
		kind: "entity",
		section: "crosscutting",
		label: "Outbox de eventos de dominio",
		definition:
			"La cola transaccional de eventos de dominio: se escriben junto al cambio que los produjo y se despachan después, con reintentos y bloqueo.",
		occurrences: [{ code: "DomainEventOutbox", db: "domain_event_outbox" }],
	},
	{
		slug: "entidad-correo-de-pedido",
		kind: "entity",
		section: "crosscutting",
		label: "Correo de pedido",
		definition:
			"Registra el aviso al cliente y su estado de envío para ese pedido.",
		occurrences: [
			{ code: "CustomerEmailDelivery", db: "customer_email_delivery" },
		],
	},
	{
		slug: "estado-correo-pending",
		kind: "status",
		section: "crosscutting",
		label: "Pendiente de envío",
		definition: "El correo espera su primer intento o un reintento.",
		occurrences: [
			{
				code: "CustomerEmailStatus.pending",
				db: "customer_email_delivery.status",
			},
		],
	},
	{
		slug: "estado-correo-processing",
		kind: "status",
		section: "crosscutting",
		label: "Envío en curso",
		definition: "Un proceso tiene asignado temporalmente el envío.",
		occurrences: [
			{
				code: "CustomerEmailStatus.processing",
				db: "customer_email_delivery.status",
			},
		],
	},
	{
		slug: "estado-correo-accepted",
		kind: "status",
		section: "crosscutting",
		label: "Aceptado por el proveedor",
		definition: "El proveedor aceptó el correo y CoCo guardó su identificador.",
		occurrences: [
			{
				code: "CustomerEmailStatus.accepted",
				db: "customer_email_delivery.status",
			},
		],
	},
	{
		slug: "estado-correo-skipped",
		kind: "status",
		section: "crosscutting",
		label: "Aviso omitido",
		definition: "El aviso perdió vigencia o la cuenta ya no puede recibirlo.",
		occurrences: [
			{
				code: "CustomerEmailStatus.skipped",
				db: "customer_email_delivery.status",
			},
		],
	},
	{
		slug: "estado-correo-review",
		kind: "status",
		section: "crosscutting",
		label: "Requiere revisión",
		definition:
			"El envío requiere que un operador revise el resultado antes de reintentarlo.",
		occurrences: [
			{
				code: "CustomerEmailStatus.review",
				db: "customer_email_delivery.status",
			},
		],
	},
	{
		slug: "entidad-canal",
		kind: "entity",
		section: "crosscutting",
		label: "Canal",
		definition:
			"Un canal de notificación declarado con su tipo y su credencial. Está modelado pero todavía sin uso en la aplicación.",
		occurrences: [{ code: "Channel", db: "channel" }],
	},
	{
		slug: "entidad-propuesta-de-glosario",
		kind: "entity",
		section: "crosscutting",
		label: "Propuesta de glosario",
		definition:
			"La fila que guarda una propuesta de cambio, con un snapshot de la entrada que cuestiona (slug, nombre y valor actual). El snapshot existe porque las entradas viven en el código y el servidor no puede resolverlas.",
		occurrences: [{ code: "GlossaryProposal", db: "glossary_proposal" }],
	},

	// --- Estados: propuesta de glosario --------------------------------------
	{
		slug: "estado-propuesta-campo-nombre",
		kind: "status",
		section: "crosscutting",
		label: glossaryProposalFieldLabelMap.label,
		definition: "La propuesta cuestiona cómo se llama el término en la UI.",
		occurrences: [
			{ code: "GlossaryProposalField.label", db: "glossary_proposal.field" },
		],
	},
	{
		slug: "estado-propuesta-campo-definicion",
		kind: "status",
		section: "crosscutting",
		label: glossaryProposalFieldLabelMap.definition,
		definition: "La propuesta cuestiona qué dice la definición del término.",
		occurrences: [
			{
				code: "GlossaryProposalField.definition",
				db: "glossary_proposal.field",
			},
		],
	},
	{
		slug: "estado-propuesta-campo-identificador",
		kind: "status",
		section: "crosscutting",
		label: glossaryProposalFieldLabelMap.identifier,
		definition:
			"La propuesta cuestiona el símbolo de código o la columna con la que el término se materializa.",
		occurrences: [
			{
				code: "GlossaryProposalField.identifier",
				db: "glossary_proposal.field",
			},
		],
	},
	{
		slug: "estado-propuesta-abierta",
		kind: "status",
		section: "crosscutting",
		label: glossaryProposalStatusLabelMap.open,
		definition: "La propuesta espera que un superadmin la decida.",
		occurrences: [
			{ code: "GlossaryProposalStatus.open", db: "glossary_proposal.status" },
		],
	},
	{
		slug: "estado-propuesta-aceptada",
		kind: "status",
		section: "crosscutting",
		label: glossaryProposalStatusLabelMap.accepted,
		definition:
			"Hubo acuerdo, pero el código todavía dice lo anterior: falta la edición del dataset, del label map y de CONTEXT.md.",
		occurrences: [
			{
				code: "GlossaryProposalStatus.accepted",
				db: "glossary_proposal.status",
			},
		],
	},
	{
		slug: "estado-propuesta-aplicada",
		kind: "status",
		section: "crosscutting",
		label: glossaryProposalStatusLabelMap.applied,
		definition:
			"El cambio ya está en el código. Lo marca un superadmin a mano: nada lo detecta solo.",
		occurrences: [
			{
				code: "GlossaryProposalStatus.applied",
				db: "glossary_proposal.status",
			},
		],
	},
	{
		slug: "estado-propuesta-rechazada",
		kind: "status",
		section: "crosscutting",
		label: glossaryProposalStatusLabelMap.rejected,
		definition: "Se decidió no cambiar nada; la entrada queda como está.",
		occurrences: [
			{
				code: "GlossaryProposalStatus.rejected",
				db: "glossary_proposal.status",
			},
		],
	},

	// --- Estados: outbox -----------------------------------------------------
	{
		slug: "estado-outbox-pendiente",
		kind: "status",
		section: "crosscutting",
		label: "Pendiente de despacho",
		definition: "El evento está encolado y todavía no lo tomó ningún worker.",
		occurrences: [
			{
				code: "DomainEventOutboxStatus.pending",
				db: "domain_event_outbox.status",
			},
		],
	},
	{
		slug: "estado-outbox-procesando",
		kind: "status",
		section: "crosscutting",
		label: "Procesando",
		definition:
			"Un worker tomó el evento y lo tiene bloqueado mientras lo despacha.",
		occurrences: [
			{
				code: "DomainEventOutboxStatus.processing",
				db: "domain_event_outbox.status",
			},
		],
	},
	{
		slug: "estado-outbox-procesado",
		kind: "status",
		section: "crosscutting",
		label: "Procesado",
		definition: "El evento se despachó con éxito.",
		occurrences: [
			{
				code: "DomainEventOutboxStatus.processed",
				db: "domain_event_outbox.status",
			},
		],
	},
	{
		slug: "estado-outbox-fallido",
		kind: "status",
		section: "crosscutting",
		label: "Fallido en el despacho",
		definition:
			"El despacho falló; el error queda en `lastError` y el contador de intentos sube.",
		occurrences: [
			{
				code: "DomainEventOutboxStatus.failed",
				db: "domain_event_outbox.status",
			},
		],
	},

	// --- Estados: canal ------------------------------------------------------
	{
		slug: "estado-canal-email",
		kind: "status",
		section: "crosscutting",
		label: "Email",
		occurrences: [{ code: "ChannelType.email", db: "channel.type" }],
	},
	{
		slug: "estado-canal-sms",
		kind: "status",
		section: "crosscutting",
		label: "SMS",
		occurrences: [{ code: "ChannelType.sms", db: "channel.type" }],
	},
	{
		slug: "estado-canal-whatsapp",
		kind: "status",
		section: "crosscutting",
		label: "WhatsApp",
		occurrences: [{ code: "ChannelType.whatsapp", db: "channel.type" }],
	},
	{
		slug: "estado-canal-push",
		kind: "status",
		section: "crosscutting",
		label: "Notificación push",
		occurrences: [
			{ code: "ChannelType.push_notification", db: "channel.type" },
		],
	},
	{
		slug: "estado-canal-otro",
		kind: "status",
		section: "crosscutting",
		label: "Otro canal",
		occurrences: [{ code: "ChannelType.other", db: "channel.type" }],
	},
];
