// Datos de ejemplo, estado y piezas comunes de los tres prototipos.
// Etiquetas de estado y de acción: parten de los *.mappers.ts de cada entidad;
// «En tránsito» (con tilde) y «Armar envío» son propuestas del prototipo.
// Clientes, proveedores, códigos y montos son inventados.
const P = (() => {
	const svg = (d) =>
		`<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
	const ICONS = {
		more: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
		x: '<path d="M6 6l12 12M18 6L6 18"/>',
		check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
		chevron: '<path d="M9 6l6 6-6 6"/>',
		arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
		clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
		alert: '<path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17v.5"/>',
		search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
		menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
		card: '<rect width="20" height="14" x="2" y="5" rx="2"/><path d="M2 10h20"/>',
		cart: '<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>',
		clipboard: '<rect width="8" height="4" x="8" y="2" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2M12 11h4M12 16h4M8 11h.01M8 16h.01"/>',
		route: '<circle cx="6" cy="19" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="3"/>',
		rollover: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
		boxes: '<path d="M12 3l4 2v4l-4 2-4-2V5z"/><path d="M8 13l4 2v4l-4 2-4-2v-4z"/><path d="M16 13l4 2v4l-4 2-4-2v-4z"/>',
		operation: '<path d="M21 10V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l2-1.14"/><path d="m7.5 4.27 9 5.15M3.29 7 12 12l8.71-5M12 22V12"/><circle cx="18.5" cy="15.5" r="2.5"/><path d="M20.27 17.27 22 19"/>',
		plus: '<path d="M12 5v14M5 12h14"/>',
		checkCircle: '<circle cx="12" cy="12" r="9"/><path d="M8.5 12.5l2.5 2.5 4.5-5"/>',
		checks: '<path d="M2 12.5l4 4L15 7.5"/><path d="M11 16l1.5 1.5L22 7.5"/>',
		banknote: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/>',
		send: '<path d="M21 3L10 14"/><path d="M21 3l-7 18-4-7-7-4z"/>',
		upload: '<path d="M12 15V4M8 8l4-4 4 4"/><path d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>',
		dispatch: '<path d="M4 5v14"/><path d="M9 12h12M16 7l5 5-5 5"/>',
		receive: '<path d="M12 4v11M7 10l5 5 5-5"/><path d="M5 20h14"/>',
		scissors: '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M8.1 8.1L20 20M8.1 15.9L20 4"/>',
		refresh: '<path d="M20 11a8 8 0 0 0-14.9-3M4 5v4h4"/><path d="M4 13a8 8 0 0 0 14.9 3M20 19v-4h-4"/>',
		xCircle: '<circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/>',
		trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
		ban: '<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/>',
		split: '<path d="M4 12h6l4-6h6M10 12l4 6h6"/>',
		up: '<path d="M12 19V5M6 11l6-6 6 6"/>',
		calendar: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
		factory: '<path d="M4 20V9l5 3V9l5 3V5h6v15z"/>',
		truck: '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2M15 18H9M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
		box: '<path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z"/><path d="M12 22V12M3.3 7l8.7 5 8.7-5M7.5 4.27l9 5.15"/>',
		home: '<path d="M4 11l8-6 8 6v8H4z"/><path d="M10 19v-5h4v5"/>',
		move: '<path d="M4 12h16M15 7l5 5-5 5"/>',
		scale: '<path d="M12 4v16M6 20h12M5 8h14M5 8l-2 6h4zM19 8l-2 6h4z"/>',
		info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8v.5"/>',
		megaphone: '<path d="M4 10v4l10 4V6zM14 9h3a3 3 0 0 1 0 6h-3M7 15v4"/>',
		users: '<circle cx="9" cy="9" r="3"/><path d="M3 19a6 6 0 0 1 12 0M16 6a3 3 0 0 1 0 6M18 19a5 5 0 0 0-2-4"/>',
		undo: '<path d="M8 6L4 10l4 4"/><path d="M4 10h10a5 5 0 0 1 0 10h-3"/>',
	};
	const ico = (key) => svg(ICONS[key]);
	const $ = (sel) => document.querySelector(sel);

	// Un ícono por entidad, el mismo del menú lateral, en toda superficie.
	const ENTITIES = {
		payment: { icon: "card", label: "Pago", nav: "Pagos" },
		operation: { icon: "operation", label: "Operación", nav: "Operaciones" },
		lot: { icon: "boxes", label: "Lote", nav: "Lotes" },
		supplierOrder: { icon: "clipboard", label: "Orden de proveedor", nav: "Órdenes de proveedor" },
		package: { icon: "box", label: "Paquete", nav: "Paquetes" },
		shipment: { icon: "truck", label: "Envío", nav: "Envíos" },
		carrierOrder: { icon: "route", label: "Orden de transporte", nav: "Órdenes de transporte" },
		rollOver: { icon: "rollover", label: "Rollover", nav: "Rollovers" },
		cart: { icon: "cart", label: "Carrito", nav: "Carritos" },
	};

	// Cada comando tiene un ícono fijo y una familia, que decide su color.
	const KINDS = {
		advance: "Avanza el camino normal. Relleno azul: es el siguiente paso.",
		remedy: "Devuelve al camino normal algo que salió de él. Relleno naranja.",
		exception: "Saca el registro del camino normal. Contorno ámbar.",
		destructive: "Cancela o da de baja. Contorno rojo.",
		neutral: "Reorganiza sin cambiar la etapa. Contorno gris.",
	};
	const COMMANDS = {
		Verificar: ["checkCircle", "advance"],
		Acreditar: ["banknote", "advance"],
		"Nueva operación": ["plus", "advance"],
		Solicitar: ["send", "advance"],
		Confirmar: ["check", "advance"],
		"Registrar despacho": ["upload", "advance"],
		Despachar: ["dispatch", "advance"],
		Recibir: ["receive", "advance"],
		Fraccionar: ["scissors", "advance"],
		"Armar envío": ["plus", "advance"],
		Entregar: ["home", "advance"],
		"Confirmar entrega": ["checks", "advance"],
		Recuperar: ["undo", "remedy"],
		Reintentar: ["refresh", "remedy"],
		Resolver: ["checkCircle", "remedy"],
		"Marcar demorado": ["clock", "exception"],
		"Marcar fallido": ["xCircle", "exception"],
		"Dar de baja": ["trash", "destructive"],
		"Cancelar orden": ["ban", "destructive"],
		"Cancelar línea": ["ban", "destructive"],
		"Agregar paquetes": ["plus", "neutral"],
		Dividir: ["split", "neutral"],
		"Promover a salida": ["up", "neutral"],
	};
	const command = (label) => {
		const [icon, kind] = COMMANDS[label] ?? ["arrow", "neutral"];
		return { icon, kind };
	};

	const state = {
		view: "board",
		device: "desktop",
		load: "normal",
		received: false,
		detail: false,
		receive: false,
		station: "attention",
		tab: "resumen",
		recv: null,
	};
	let variant = null;
	let toastTimer = 0;

	const RECEIVE_LINES = [
		{ lot: "LOT-0211", product: "Almendra Non Pareil", pkg: "PAQ-0094 · Caja 1", qty: 20 },
		{ lot: "LOT-0212", product: "Nuez mariposa", pkg: "PAQ-0094 · Caja 1", qty: 12 },
		{ lot: "LOT-0213", product: "Castaña de cajú", pkg: "PAQ-0095 · Caja 2", qty: 10 },
		{ lot: "LOT-0214", product: "Dátil", pkg: "PAQ-0096 · Caja 3", qty: 12 },
		{ lot: "LOT-0215", product: "Mix deportivo", pkg: "PAQ-0097 · Caja 4", qty: 8 },
	];
	const INBOUND = [
		["PAQ-0094", "Caja 1", "2 líneas", "32 kg", "11 carritos"],
		["PAQ-0095", "Caja 2", "1 línea", "10 kg", "4 carritos"],
		["PAQ-0096", "Caja 3", "1 línea", "12 kg", "5 carritos"],
		["PAQ-0097", "Caja 4", "1 línea", "8 kg", "3 carritos"],
	];
	const OFF = {
		dispatch: ["Despachar", "El envío ya salió."],
		addPackages: ["Agregar paquetes", "Solo antes del despacho."],
		deliver: ["Entregar", "Solo para envíos al cliente."],
		retry: ["Reintentar", "Solo para envíos fallidos."],
		split: ["Dividir", "El paquete tiene una sola línea."],
		promote: ["Promover a salida", "Tiene demanda de más de un carrito."],
	};

	const NAMES = ["Pedro Gil", "Noelia Ríos", "Hugo Paz", "Emma Soto", "Luis Ferro", "Mora Díaz"];

	const inboundRow = ([code, name, lines, kg, carts], isNew) => ({
		ent: "package",
		code,
		kind: "Paquete de entrada",
		status: ["Recibido", "success"],
		facts: [name, lines, kg, carts],
		wait: isNew ? "Recibido recién" : "Recibido hace 1 día",
		next: { label: "Fraccionar" },
		others: ["Marcar demorado", "Marcar fallido"],
		off: [OFF.promote, OFF.split],
		isNew,
	});

	function data() {
		const many = state.load === "many";
		const env31 = {
			ent: "shipment",
			code: "ENV-0031",
			kind: "Transferencia interna",
			status: ["En tránsito", "info"],
			facts: ["Transporte Cruz del Sur", "4 paquetes", "62 kg"],
			wait: "Despachado hace 6 días",
			next: { label: "Recibir", act: "receive" },
			others: ["Marcar demorado", "Marcar fallido"],
			off: [OFF.dispatch, OFF.addPackages, OFF.deliver],
			hasDetail: true,
		};
		return {
			attention: [
				{
					ent: "shipment",
					code: "ENV-0027",
					kind: "Entrega a usuario",
					status: ["Demorado", "warning"],
					tone: "warning",
					facts: ["A domicilio", "Kuanip 580", "1 paquete"],
					reason: "No había nadie en el domicilio. Segundo intento sin fecha.",
					wait: "Demorado hace 2 días",
					next: { label: "Recuperar" },
					others: ["Entregar", "Marcar fallido"],
					off: [OFF.retry],
				},
				{
					ent: "package",
					code: "PAQ-0102",
					kind: "Paquete de salida",
					status: ["Fallido", "destructive"],
					tone: "destructive",
					facts: ["Dátil 1 kg", "Julieta Farías"],
					reason: "La bolsa se rompió al fraccionar.",
					wait: "Fallido hace 1 día",
					next: { label: "Recuperar" },
					others: ["Dar de baja"],
				},
				{
					ent: "rollOver",
					code: "Rollover #14",
					kind: "Rollover abierto",
					status: ["Abierto", "warning"],
					tone: "warning",
					facts: ["Nuez mariposa", "1,5 kg", "1 cliente"],
					reason: "Las últimas 2 operaciones no lo tomaron.",
					wait: "Abierto hace 16 días",
					next: { label: "Resolver" },
				},
			],
			declared: [
				["ORD-1052", "Marina Sosa", "$ 69.777", "Informó hace 2 h"],
				["ORD-1049", "Tomás Vera", "$ 41.230", "Informó hace 5 h"],
				["ORD-1047", "Lucía Benítez", "$ 88.400", "Informó ayer"],
				...(many ? NAMES.map((name, index) => [`ORD-10${40 - index}`, name, `$ ${31 + index * 9}.${350 + index * 90}`, "Informó hace 2 días"]) : []),
			].map(([code, client, amount, wait]) => ({
				ent: "payment",
				code,
				kind: client,
				status: ["Comprobante informado", "info"],
				facts: ["Transferencia", `Esperado ${amount}`],
				wait,
				next: { label: "Verificar" },
			})),
			awaiting: [
				["ORD-1055", "Bruno Aguirre", "$ 23.900", "Pidió hace 3 h"],
				["ORD-1054", "Sol Medina", "$ 57.120", "Pidió hace 8 h"],
				["ORD-1051", "Iván Rojas", "$ 34.650", "Pidió ayer"],
				["ORD-1044", "Ana Quiroga", "$ 19.800", "Pidió hace 3 días"],
			].map(([code, client, amount, wait]) => ({
				ent: "payment",
				code,
				kind: client,
				status: ["Esperando transferencia", "neutral"],
				facts: [`Esperado ${amount}`],
				wait,
				next: { label: "Acreditar" },
			})),
			supplier: [
				["OC-0041", "Pendiente", "neutral", "Solicitar", "Creada hace 4 h", "OP-0019"],
				["OC-0040", "Solicitada", "info", "Confirmar", "Solicitada hace 3 días", "OP-0018"],
				["OC-0039", "Confirmada", "info", "Registrar despacho", "Confirmada hace 2 días", "OP-0017"],
			].map(([code, label, tone, next, wait, op], index) => ({
				ent: "supplierOrder",
				code,
				kind: "Frutos del Sur SRL",
				status: [label, tone],
				facts: [`${12 - index * 2} lotes`, `${86 - index * 9} kg`, entity("operation", op)],
				wait,
				next: { label: next },
				others: ["Cancelar orden", "Cancelar línea"],
			})),
			inTransit: [
				...(state.received ? [] : [env31]),
				{
					ent: "shipment",
					code: "ENV-0033",
					kind: "Transferencia interna",
					status: ["Listo para despacho", "info"],
					facts: ["Transporte Cruz del Sur", "2 paquetes", "27 kg"],
					wait: "Listo hace 1 día",
					next: { label: "Despachar" },
					others: ["Agregar paquetes", "Marcar demorado", "Marcar fallido"],
				},
			],
			fractionation: [
				...(state.received ? INBOUND.map((row) => inboundRow(row, true)) : []),
				inboundRow(["PAQ-0088", "Caja 2", "2 líneas", "14 kg", "6 carritos"], false),
				inboundRow(["PAQ-0089", "Caja 3", "1 línea", "10 kg", "4 carritos"], false),
				...(many ? NAMES.map((_, index) => inboundRow([`PAQ-008${index + 1}`, `Caja ${index + 4}`, "1 línea", `${6 + index * 2} kg`, `${2 + index} carritos`], false)) : []),
			],
			ready: [
				{
					title: "Punto de retiro Centro",
					facts: ["San Martín 450", "5 paquetes", "5 clientes"],
					wait: "El más viejo espera hace 2 días",
					next: { label: "Armar envío" },
				},
				{
					title: "A domicilio · Carla Ruiz",
					facts: ["Gobernador Paz 1240", "1 paquete"],
					wait: "Listo hace 1 día",
					next: { label: "Armar envío" },
				},
				{
					title: "Sin elección",
					facts: [entity("package", "PAQ-0079"), "Darío Luna"],
					wait: "Listo hace 3 días",
					blocked: "El cliente todavía no eligió cómo recibirlo.",
				},
			],
			shipments: [
				{
					ent: "shipment",
					code: "ENV-0029",
					kind: "Entrega a usuario",
					status: ["En tránsito", "info"],
					facts: ["Punto de retiro Río Pipo", "3 paquetes"],
					wait: "Despachado hace 3 h",
					next: { label: "Entregar" },
					others: ["Marcar demorado", "Marcar fallido"],
				},
			],
			awaitingCollection: [
				["PAQ-0071", "Julián Paz", "hace 2 días"],
				["PAQ-0072", "Rocío Díaz", "hace 1 día"],
			].map(([code, client, since]) => ({
				ent: "package",
				code,
				kind: client,
				status: ["En el punto de retiro", "info"],
				facts: ["Punto de retiro Centro"],
				wait: `Espera retiro ${since}`,
				next: { label: "Confirmar entrega" },
				others: ["Marcar demorado", "Marcar fallido"],
			})),
		};
	}

	const entity = (type, code, act = "demo-detail") =>
		`<button class="ent" data-act="${act}" data-code="${code}" title="${ENTITIES[type].label} ${code}">${ico(ENTITIES[type].icon)}${code}</button>`;

	const actionButton = (label, code, cls = "") => {
		const { icon, kind } = command(label);
		return `<button class="${cls} k-${kind}" data-act="demo" data-label="${label}" data-code="${code}">${ico(icon)}${label}</button>`;
	};

	const badge = ([label, tone]) =>
		`<span class="badge t-${tone}"><i></i>${label}</span>`;

	function nextButton(row, small) {
		if (!row.next) return "";
		const { icon, kind } = command(row.next.label);
		return `<button class="btn btn-primary${kind === "remedy" ? " btn-remedy" : ""}${small ? " btn-sm" : ""}" data-act="${row.next.act ?? "demo"}" data-label="${row.next.label}" data-code="${row.code ?? row.title}">${ico(icon)}${row.next.label}</button>`;
	}

	function offList(off) {
		if (!off?.length) return "";
		return `<details class="off"><summary>No disponibles (${off.length})</summary>${off
			.map(([label, why]) => `<p><b>${label}</b>${why}</p>`)
			.join("")}</details>`;
	}

	function menu(row) {
		if (!row.others?.length && !row.off?.length) return "";
		return `<details class="menu">
			<summary class="btn btn-ghost btn-icon${variant.smallButtons ? " btn-sm" : ""}" aria-label="Otras acciones de ${row.code}">${ico("more")}</summary>
			<div class="menu-pop">
				<p class="menu-h">Otras acciones</p>
				${(row.others ?? []).map((label) => actionButton(label, row.code)).join("")}
				${offList(row.off)}
			</div>
		</details>`;
	}

	function row(item) {
		const id = item.code
			? `${entity(item.ent, item.code, item.hasDetail ? "detail" : "demo-detail")}<span class="kind">${item.kind}</span>`
			: "";
		return `<article class="row${item.isNew ? " is-new" : ""}${item.tone ? ` t-${item.tone}` : ""}">
			<div class="row-main">
				${id || item.status ? `<div class="row-id">${id}${item.status ? badge(item.status) : ""}</div>` : ""}
				${item.title ? `<p class="row-title">${item.title}</p>` : ""}
				<ul class="facts">${item.facts.map((fact) => `<li>${fact}</li>`).join("")}</ul>
				${item.reason ? `<p class="reason">${ico("alert")}${item.reason}</p>` : ""}
			</div>
			<p class="row-wait">${ico("clock")}${item.wait}</p>
			<div class="row-actions">${item.blocked ? `<span class="row-blocked">${item.blocked}</span>` : nextButton(item, variant.smallButtons) + menu(item)}</div>
		</article>`;
	}

	// Con `cardCap`, lo que pasa del tope va a una lista densa plegada.
	function rows(items, dense = false) {
		if (!items.length) return `<p class="none">Nada pendiente</p>`;
		const cap = dense ? 0 : variant.cardCap;
		if (!cap || items.length <= cap)
			return `<div class="rows${dense ? " dense" : ""}">${items.map(row).join("")}</div>`;
		const rest = items.slice(cap);
		return `<div class="rows">${items.slice(0, cap).map(row).join("")}</div>
			<details class="fold"><summary>${ico("chevron")}Ver ${rest.length} más en lista</summary>${rows(rest, true)}</details>`;
	}

	const group = (title, items) =>
		`<div class="group"><h4 class="group-h">${title}<span class="count${items.length ? "" : " is-zero"}">${items.length}</span></h4>${rows(items)}</div>`;

	function closingBody() {
		if (state.load === "empty") return `<p class="none">Nada pendiente</p>`;
		return `<div class="closing">
			<dl class="stats">
				<div><dt>Pedidos pagos sin agrupar</dt><dd>18</dd><small>43 ítems</small></div>
				<div><dt>Rollovers que se suman</dt><dd>2</dd><small>3,5 kg</small></div>
				<div><dt>Ventana sugerida</dt><dd>4/12 → 11/12</dd><small>desde el cierre anterior</small></div>
			</dl>
			<p class="notice t-warning">${ico("alert")}<span>1 transferencia se informó después del cierre anterior. Si la verificás antes de ejecutar, entra en esta operación.</span></p>
			<div class="cta"><button class="btn btn-primary" data-act="demo" data-label="Nueva operación" data-code="la semana">${ico("plus")}Nueva operación</button><span class="after">Después: revisar y ejecutar la operación</span></div>
		</div>`;
	}

	function model() {
		const d = data();
		if (state.load === "empty") {
			for (const key of Object.keys(d)) d[key] = [];
		}
		const delivery = d.ready.length + d.shipments.length + d.awaitingCollection.length;
		const stations = [
			{
				key: "payments",
				title: "Pagos",
				icon: "card",
				desc: "Transferencias con comprobante informado, para verificar contra el banco.",
				count: d.declared.length,
				body:
					rows(d.declared) +
					(d.awaiting.length
						? `<details class="fold"><summary>${ico("chevron")}Esperando transferencia (${d.awaiting.length})</summary>${rows(d.awaiting, true)}</details>`
						: ""),
				all: "/admin/payments",
			},
			{
				key: "weeklyClosing",
				title: "Cierre de la semana",
				icon: "calendar",
				desc: "Demanda paga que entra en la próxima operación.",
				count: state.load === "empty" ? 0 : 1,
				body: closingBody(),
				all: "/admin/operations",
			},
			{
				key: "supplier",
				title: "Proveedor",
				icon: "clipboard",
				desc: "Órdenes para solicitar, confirmar y registrar su despacho.",
				count: d.supplier.length,
				body: rows(d.supplier),
				all: "/admin/supplier-orders",
			},
			{
				key: "inTransit",
				title: "En viaje",
				icon: "truck",
				desc: "Transferencias internas entre el proveedor y el depósito.",
				count: d.inTransit.length,
				body: rows(d.inTransit),
				all: "/admin/shipments?type=internalTransfer",
			},
			{
				key: "fractionation",
				title: "Fraccionamiento",
				icon: "box",
				desc: "Paquetes recibidos para fraccionar por pedido.",
				count: d.fractionation.length,
				body: rows(d.fractionation),
				all: "/admin/packages?leg=inbound&status=received",
			},
			{
				key: "delivery",
				title: "Entrega",
				icon: "home",
				desc: "Paquetes listos, envíos al cliente y retiros por confirmar.",
				count: delivery,
				body: delivery
					? group("Listos para salir", d.ready) +
						group("Envíos en curso", d.shipments) +
						group("Esperando retiro", d.awaitingCollection)
					: rows([]),
				all: "/admin/packages?leg=outbound",
			},
		].map((station, index) => ({ ...station, n: index + 1 }));

		return {
			total: d.attention.length + stations.reduce((sum, s) => sum + s.count, 0),
			attention: {
				key: "attention",
				title: "Requiere atención",
				icon: "alert",
				desc: "Registros que salieron del camino normal y piden una decisión.",
				count: d.attention.length,
				body: rows(d.attention),
			},
			stations,
		};
	}

	const viewAll = (station) =>
		station.all
			? `<a class="viewall" href="#" data-act="route" data-label="${station.all}">Ver todos</a>`
			: "";

	const allClear = () =>
		`<div class="all-clear">${ico("check")}<b>Todo al día</b><p>No hay ningún pendiente en las seis estaciones.</p></div>`;

	function shell(board) {
		const nav = (label, icon, extra = "") => `<a href="#" data-act="noop"${extra}>${ico(icon)}${label}</a>`;
		const entityNav = (keys) => keys.map((key) => nav(ENTITIES[key].nav, ENTITIES[key].icon)).join("");
		return `<aside class="side">
			<div class="brand">CoCo <span>admin</span></div>
			<nav>
				${nav("Inicio", "home", ' class="on"')}
				<p>Operación</p>
				${entityNav(["cart", "operation", "lot", "supplierOrder", "package", "shipment", "carrierOrder", "rollOver"])}
				<p>Pagos</p>
				${nav(`Pagos${state.load === "empty" ? "" : " <em>3</em>"}`, "card")}
				<p>Catálogo</p>
				${nav("Proveedores", "factory")}${nav("Cierre semanal", "calendar")}
			</nav>
		</aside>
		<div class="main">
			<header class="top">${ico("menu")}Inicio</header>
			<div class="content">
				<div class="page-head">
					<div><h1>Tablero de operación</h1><p>Próximo cierre semanal: <b>domingo 13/12, 20:00</b> · faltan 2 días</p></div>
					<label class="search">${ico("search")}<input placeholder="Buscar carrito por código o cliente" aria-label="Buscar carrito"></label>
				</div>
				${board}
			</div>
		</div>`;
	}

	const STEPS = ["Pendiente", "Preparando", "Listo para despacho", "En tránsito", "Recibido"];

	function stepper(current) {
		const done = current >= STEPS.length - 1;
		return `<ol class="stepper">${STEPS.map((label, index) => `<li class="${index < current || done ? "done" : index === current ? "current" : "pending"}"><i></i>${label}</li>`).join("")}</ol>
			<p class="stepper-m">${STEPS[current]}<span>Paso ${current + 1} de ${STEPS.length}</span><i>${STEPS.map((_, index) => `<u class="${index <= current ? "on" : ""}"></u>`).join("")}</i></p>`;
	}

	const TABS = {
		resumen: () => `<dl class="kv">
			<div><dt>Origen</dt><dd>Frutos del Sur SRL · Buenos Aires</dd></div>
			<div><dt>Destino</dt><dd>Depósito CoCo · Ushuaia</dd></div>
			<div><dt>Transportista</dt><dd>Transporte Cruz del Sur</dd></div>
			<div><dt>Guía</dt><dd>CDS-448120</dd></div>
			<div><dt>Despachado</dt><dd>5/12/2026, 9:40</dd></div>
			<div><dt>Carga</dt><dd>4 paquetes · 5 líneas · 62 kg</dd></div>
		</dl>`,
		paquetes: () =>
			`<ul class="plain">${INBOUND.map(([code, name, lines, kg]) => `<li><div>${entity("package", code)} <span>${name}</span></div><span>${lines} · ${kg}</span></li>`).join("")}</ul>`,
		actividad: () => `<ul class="plain">
			${state.received ? "<li><div>Recibido en el depósito</div><span>11/12, recién</span></li>" : ""}
			<li><div>Despachado por el proveedor</div><span>5/12, 9:40</span></li>
			<li><div>Listo para despacho</div><span>4/12, 17:05</span></li>
			<li><div>Creado desde la orden ${entity("supplierOrder", "OC-0038")}</div><span>3/12, 11:20</span></li>
		</ul>`,
	};

	function detail() {
		const got = state.received;
		const others = got ? [] : ["Marcar demorado", "Marcar fallido"];
		const off = got ? [] : [OFF.dispatch, OFF.addPackages, OFF.deliver];
		return `<div class="overlay" data-close="detail">
			<section class="panel detail" role="dialog" aria-label="Detalle de ENV-0031">
				<header class="panel-head">
					<div>
						<div class="d-title"><h2 class="ent-title">${ico("truck")}ENV-0031</h2>${badge(["Transferencia interna", "neutral"])}${badge(got ? ["Recibido", "success"] : ["En tránsito", "info"])}</div>
						<p>${got ? "Recibido hoy" : "Despachado hace 6 días"} · Transporte Cruz del Sur · 4 paquetes · 62 kg</p>
					</div>
					<button class="btn btn-ghost btn-icon" data-close="detail" aria-label="Cerrar">${ico("x")}</button>
				</header>
				<div class="panel-body"><div class="d-body">
					<div class="d-progress">${stepper(got ? 4 : 3)}</div>
					<section class="d-next${got ? " is-done" : ""}">
						<p class="lbl">Siguiente paso</p>
						<div class="d-next-row">${
							got
								? "<div><b>El envío no tiene siguiente paso</b><span class=\"after\">Sus 4 paquetes esperan en Fraccionamiento.</span></div>"
								: `<div><b>Recibir el envío y registrar lo que llegó</b><span class="after">Después: fraccionar los paquetes recibidos</span></div><button class="btn btn-primary" data-act="receive">${ico("receive")}Recibir</button>`
						}</div>
					</section>
					<section class="d-others">
						<p class="lbl">Otras acciones</p>
						${others.length ? `<div class="chips">${others.map((label) => actionButton(label, "ENV-0031", "btn btn-outline btn-sm")).join("")}</div>` : '<p class="after">Ninguna disponible.</p>'}
						${offList(off)}
					</section>
					<section class="d-related">
						<p class="lbl">Relacionados</p>
						<ul class="links">
							<li><span>Orden de proveedor</span>${entity("supplierOrder", "OC-0038")}</li>
							<li><span>Orden de transporte</span>${entity("carrierOrder", "OT-0012")}</li>
							<li><span>Paquetes</span>${INBOUND.map(([code]) => entity("package", code)).join("")}</li>
						</ul>
					</section>
					<section class="d-data">
						<div class="tabs" role="tablist">${[["resumen", "Resumen"], ["paquetes", "Paquetes (4)"], ["actividad", "Actividad"]].map(([key, label]) => `<button role="tab" aria-selected="${state.tab === key}" data-tab="${key}">${label}</button>`).join("")}</div>
						${TABS[state.tab]()}
					</section>
				</div></div>
			</section>
		</div>`;
	}

	const parse = (text) => {
		const value = Number(String(text).trim().replace(",", "."));
		return String(text).trim() === "" || Number.isNaN(value) || value < 0 ? null : value;
	};
	const kg = (n) => `${String(Math.round(n * 1000) / 1000).replace(".", ",")} kg`;

	function receiveDraft() {
		let blocked = false;
		let shortfall = 0;
		let lines = 0;
		RECEIVE_LINES.forEach((line, index) => {
			const got = parse(state.recv.q[index]);
			if (got === null || got > line.qty) {
				blocked = true;
				return;
			}
			if (got > 0) lines += 1;
			if (got < line.qty) {
				shortfall += line.qty - got;
				if (!state.recv.reason[index].trim()) blocked = true;
			}
		});
		if (state.recv.final && !state.recv.finalReason.trim()) blocked = true;
		return { blocked, shortfall, lines };
	}

	function shortHTML(index) {
		const line = RECEIVE_LINES[index];
		const got = parse(state.recv.q[index]);
		if (got === null) return `<p class="err">Ingresá una cantidad.</p>`;
		if (got > line.qty)
			return `<p class="err">No se puede recibir más de lo despachado; registrá un segundo despacho para el excedente.</p>`;
		if (got === line.qty) return "";
		return `<div class="short">
			<p>Faltante de <b>${kg(line.qty - got)}</b>${got === 0 ? " — la línea se cancela y todo vuelve a rollover" : " — vuelve a rollover para la demanda que lo absorbe"}</p>
			<div class="field"><label for="reason-${index}">Motivo del faltante</label><input id="reason-${index}" data-reason="${index}" autocomplete="off" value="${state.recv.reason[index]}"><span class="hint">Obligatorio cuando llega menos de lo despachado.</span></div>
		</div>`;
	}

	const finalHTML = () =>
		state.recv.final
			? `<div class="field"><label for="final-reason">Motivo del cierre</label><textarea id="final-reason" rows="2">${state.recv.finalReason}</textarea><span class="hint">Obligatorio si queda cantidad sin despachar.</span></div>`
			: "";

	function effectsHTML() {
		const { shortfall, lines } = receiveDraft();
		const li = (icon, text, cls = "") => `<li class="${cls}">${ico(icon)}<span>${text}</span></li>`;
		return `<h3>Qué va a pasar</h3>
			<ul>
				${li("move", "1 envío pasa a «Recibido»")}
				${li("move", "4 paquetes pasan a «Recibido»")}
				${li("move", `${lines} línea(s) pasan de «Enviado» a «Recibido»`)}
				${shortfall > 0 ? li("scale", `Faltante: ${kg(shortfall)}`) + li("info", "El faltante vuelve a rollover, absorbido por fecha de pago (más reciente primero)") : ""}
				${state.recv.final ? li("move", "1 orden de proveedor pasa de «Lista para recepción» a «Completada»") : li("info", "Si esta recepción no deja nada pendiente, la orden de proveedor se completa igual")}
				${li("megaphone", "23 ítem(s) de demanda pasan a «en depósito»", "is-customer")}
				${shortfall > 0 ? li("megaphone", "Los clientes del faltante ven un aviso de reprogramación", "is-customer") : ""}
			</ul>
			<ul class="foot">
				${li("users", "La demanda asignada no cambia, salvo la del faltante.")}
				${li("undo", "No se deshace: un error se corrige con un ajuste.")}
				${li("arrow", "Después: fraccionar los paquetes recibidos")}
			</ul>`;
	}

	function receive() {
		return `<div class="overlay" data-close="receive">
			<section class="panel" role="dialog" aria-label="Recibir ENV-0031">
				<header class="panel-head">
					<div><h2>Recibir ENV-0031</h2><p>Cada línea se recibe por su cantidad; viene precargada con lo despachado.</p></div>
					<button class="btn btn-ghost btn-icon" data-close="receive" aria-label="Cerrar">${ico("x")}</button>
				</header>
				<div class="panel-body">
					${RECEIVE_LINES.map(
						(line, index) => `<div class="line">
							<div class="line-top">
								<div><b>${line.lot} · ${line.product}</b><span>${line.pkg} · despachado ${kg(line.qty)}</span></div>
								<div class="field qty"><label for="qty-${index}">Recibido (kg)</label><input id="qty-${index}" data-qty="${index}" inputmode="decimal" autocomplete="off" value="${state.recv.q[index]}"></div>
							</div>
							<div id="short-${index}">${shortHTML(index)}</div>
						</div>`,
					).join("")}
					<label class="switch"><input type="checkbox" id="final"${state.recv.final ? " checked" : ""}><span><b>Cierre definitivo de la orden</b><span class="hint">Marca esta entrega como la última: lo que quede sin despachar vuelve a rollover y la orden de proveedor se completa.</span></span></label>
					<div id="final-wrap">${finalHTML()}</div>
					<section class="effects" id="effects">${effectsHTML()}</section>
				</div>
				<footer class="panel-foot">
					<button class="btn btn-outline" data-close="receive">Cancelar</button>
					<button class="btn btn-primary" id="submit" data-act="submit-receive"${receiveDraft().blocked ? " disabled" : ""}>${ico("receive")}Recibir</button>
				</footer>
			</section>
		</div>`;
	}

	function patchReceive() {
		$("#effects").innerHTML = effectsHTML();
		$("#submit").disabled = receiveDraft().blocked;
	}

	function toast(title, text) {
		const el = $("#toast");
		el.innerHTML = `${ico("check")}<div><b>${title}</b><span>${text}</span></div>`;
		el.hidden = false;
		clearTimeout(toastTimer);
		toastTimer = setTimeout(() => {
			el.hidden = true;
		}, 5200);
	}

	function openReceive() {
		state.recv = {
			q: RECEIVE_LINES.map((line) => String(line.qty)),
			reason: RECEIVE_LINES.map(() => ""),
			final: false,
			finalReason: "",
		};
		state.receive = true;
	}

	function setView(view) {
		state.view = view;
		state.detail = view === "detail";
		state.receive = false;
		if (view === "receive") {
			state.device = "mobile";
			state.received = false;
			openReceive();
		}
	}

	function render() {
		const scroll = $(".main")?.scrollTop ?? 0;
		document.body.classList.toggle("is-mobile", state.device === "mobile");
		$("#screen").innerHTML = shell(variant.board(model(), state));
		$(".main").scrollTop = scroll;
		$("#overlays").innerHTML = (state.detail ? detail() : "") + (state.receive ? receive() : "");

		const hash = `#${state.view},${state.device}`;
		history.replaceState(null, "", hash);
		for (const link of document.querySelectorAll(".proto a[data-variant]")) {
			link.href = link.dataset.variant + hash;
		}
		for (const button of document.querySelectorAll(".proto [data-set]")) {
			const [key, value] = button.dataset.set.split(":");
			button.setAttribute("aria-pressed", String(state[key]) === value);
		}
	}

	const ACTIONS = {
		detail() {
			state.detail = true;
			state.tab = "resumen";
		},
		receive: openReceive,
		"submit-receive"() {
			state.receive = false;
			state.detail = false;
			state.received = true;
			state.view = "board";
			toast("ENV-0031 recibido", "Después: fraccionar 4 paquetes. Ya están en Fraccionamiento.");
		},
		demo(el) {
			toast(`«${el.dataset.label}» de ${el.dataset.code}`, "Acá se abre el diálogo de hoy, con sus campos y «Qué va a pasar». En el prototipo solo está armado Recibir ENV-0031.");
		},
		"demo-detail"(el) {
			toast(`Detalle de ${el.dataset.code}`, "Se abre sobre el tablero, con la misma estructura. En el prototipo solo está armado ENV-0031.");
		},
		route(el) {
			toast("Ver todos", `Lleva a ${el.dataset.label}, ya filtrada.`);
		},
		noop() {},
	};

	function onClick(event) {
		const target = event.target;
		for (const open of document.querySelectorAll("details.menu[open]")) {
			if (!open.contains(target)) open.open = false;
		}
		const close = target.closest("[data-close]");
		if (close && (close === target || close.tagName === "BUTTON")) {
			state[close.dataset.close] = false;
			state.view = "board";
			return render();
		}
		const set = target.closest("[data-set]");
		if (set) {
			const [key, value] = set.dataset.set.split(":");
			if (key === "view") setView(value);
			else if (key === "reset") Object.assign(state, { received: false, load: "normal", station: "attention" }), setView("board");
			else state[key] = value;
			return render();
		}
		const station = target.closest("[data-station]");
		if (station) {
			state.station = station.dataset.station;
			return render();
		}
		const tab = target.closest("[data-tab]");
		if (tab) {
			state.tab = tab.dataset.tab;
			return render();
		}
		const act = target.closest("[data-act]");
		if (act) {
			if (act.tagName === "A") event.preventDefault();
			ACTIONS[act.dataset.act](act);
			if (!act.dataset.act.startsWith("demo") && act.dataset.act !== "route") render();
		}
	}

	function onInput(event) {
		const el = event.target;
		if (!state.receive) return;
		if (el.dataset.qty) {
			state.recv.q[el.dataset.qty] = el.value;
			$(`#short-${el.dataset.qty}`).innerHTML = shortHTML(Number(el.dataset.qty));
		} else if (el.dataset.reason) {
			state.recv.reason[el.dataset.reason] = el.value;
		} else if (el.id === "final") {
			state.recv.final = el.checked;
			$("#final-wrap").innerHTML = finalHTML();
		} else if (el.id === "final-reason") {
			state.recv.finalReason = el.value;
		}
		patchReceive();
	}

	function mount(config) {
		variant = config;
		const [view, device] = location.hash.slice(1).split(",");
		if (device === "mobile") state.device = "mobile";
		if (["detail", "receive"].includes(view)) setView(view);

		const seg = (label, options) =>
			`<div class="proto-g"><span>${label}</span>${options.map(([set, text]) => `<button data-set="${set}">${text}</button>`).join("")}</div>`;
		const links = [["index.html", "Comparación"], ["variante-a.html", "A · Lista"], ["variante-b.html", "B · Tarjetas"], ["variante-c.html", "C · Riel"], ["variante-d.html", "D · Elegida"]];
		document.body.innerHTML = `<div class="proto">
				<div class="proto-g">${links.map(([href, text]) => `<a href="${href}"${href === "index.html" ? "" : ` data-variant="${href}"`}${href === `variante-${config.key}.html` ? ' aria-current="page"' : ""}>${text}</a>`).join("")}</div>
				${seg("Pantalla", [["view:board", "Tablero"], ["view:detail", "Detalle ENV-0031"], ["view:receive", "Recibir en celular"]])}
				${seg("Ancho", [["device:desktop", "Escritorio"], ["device:mobile", "Celular 390"]])}
				${seg("Datos", [["load:normal", "Con pendientes"], ["load:many", "Muchos"], ["load:empty", "Todo al día"]])}
				<div class="proto-g"><button data-set="reset:1">Reiniciar</button></div>
			</div>
			<div class="stage"><div class="device">
				<div class="screen" id="screen"></div>
				<div id="overlays"></div>
				<div class="toast" id="toast" role="status" hidden></div>
			</div></div>`;
		document.addEventListener("click", onClick);
		document.addEventListener("input", onInput);
		render();
	}

	function legend() {
		const entities = Object.values(ENTITIES)
			.map(({ icon, label, nav }) => `<tr><td><span class="ent">${ico(icon)}${label}</span></td><td>${nav}</td></tr>`)
			.join("");
		const kinds = Object.entries(KINDS)
			.map(([kind, text]) => {
				const sample = (label) => {
					const filled = kind === "advance" || kind === "remedy";
					return `<span class="btn btn-sm ${filled ? `btn-primary${kind === "remedy" ? " btn-remedy" : ""}` : "btn-outline"} k-${kind}">${ico(command(label).icon)}${label}</span>`;
				};
				const labels = Object.keys(COMMANDS).filter((label) => command(label).kind === kind);
				return `<tr><td>${text}</td><td><div class="chips">${labels.map(sample).join("")}</div></td></tr>`;
			})
			.join("");
		return `<div class="tbl"><table><thead><tr><th>Entidad</th><th>Entrada del menú con el mismo ícono</th></tr></thead><tbody>${entities}</tbody></table></div>
			<div class="tbl"><table><thead><tr><th>Familia</th><th>Comandos</th></tr></thead><tbody>${kinds}</tbody></table></div>`;
	}

	return { mount, ico, viewAll, allClear, legend };
})();
