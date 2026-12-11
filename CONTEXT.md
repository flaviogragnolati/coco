# Coco Fulfillment Context

This context describes the language for the customer-facing catalog and cart, plus customer demand aggregation, sourcing, packaging, shipping, and fulfillment traceability.

## Language

### Fulfillment and operations

**Customer request**:
The customer-facing demand captured before and during order submission.
_Avoid_: Order line, purchase line

**Payment attempt**:
A customer payment attempt tied to a commercial order. It can be pending, in process, completed, failed, cancelled, refunded, or charged back, and it is not an aggregation batch for fulfillment. Its amount is what it charges. One order may go through several attempts, possibly with different payment methods and amounts. An open attempt is reused only for the same payment method: one for another method is replaced if the customer can still abandon it.
_Avoid_: Operation, payment operation

**Chargeback**:
A disputed or externally reversed customer payment after a completed payment attempt. It is distinct from a refund because it is not the platform's ordinary refund path.
_Avoid_: Refund, payment failure

**External payment**:
A payment attempt the platform never captures: the customer moves the money outside the app and an admin settles the attempt by hand. Its outcome is an administrative decision, never a provider response. It never expires by time: the next weekly closing is the target customers are told to transfer before, and a transfer that misses it joins the following week's purchase. An admin rejection fails that attempt only; the order keeps waiting for its payment, by another transfer or another method. The admin UI labels it "Pago externo"; customers read it as "Transferencia bancaria", the only form it takes today.
_Avoid_: Manual payment, offline payment, transfer (as the domain term), "Pago externo" on customer screens

**Declared receipt**:
The transfer reference a customer reports for an external payment. It records a claim, not a settlement: the attempt stays pending until an admin confirms it. Spanish-facing UI labels it "Comprobante declarado".
_Avoid_: Verified receipt, proof of payment

**Transfer time**:
The date and time the money left the customer's bank for an external payment, as the bank statement shows it. An admin records it when confirming the transfer, starting from the moment the customer declared the receipt, and it is the attempt's payment time: it decides which weekly purchase the order joins, however late the admin verifies. Spanish-facing UI labels it "Fecha de la transferencia".
_Avoid_: Verification time, settlement time, declared time

**Transfer discount**:
The percentage off the products subtotal that an external payment gets: the sum of the order lines, offer discount included, never shipping. It stacks on top of the offer discount. The total is rounded down to the whole peso, and the discount is the difference. A superadmin sets one percentage in the external payment settings. The attempt freezes the percent, the subtotal and the discount when the customer confirms, so order lines and client terms never carry it (ADR 0013). Customers see it in the product dialog, in their order and at checkout, and never on a catalog card. Spanish-facing UI labels it "Descuento por transferencia".
_Avoid_: Payment discount, offer discount, promoción, recargo

**Operation**:
An aggregation batch for submitted customer demand.
_Avoid_: Job, run

**Operation draft**:
An operation created but not executed, holding its parameters, the admin's omissions, and a fingerprint of the demand set last reviewed. It materializes nothing and therefore reserves no demand. Spanish-facing UI labels it "Borrador".
_Avoid_: Preview, simulation, pending operation

**Operation review**:
The step between choosing an operation's parameters and executing it, where an admin sees the demand that would be batched and the lots it would produce. Execution is refused if the demand changed since the review. Spanish-facing UI labels it "Revisión".
_Avoid_: Confirmation, preview screen

**Operation execution**:
The step that turns a reviewed operation draft into lots, lot items, supplier orders and demand allocations. It is the only way a lot comes to exist: lots have no command of their own. Spanish-facing UI labels it "Ejecutar".
_Avoid_: Consolidar el lote, cerrar el lote, armar el lote

**Omission**:
An admin's decision to keep a demand item or a whole user out of an operation before it executes. It writes nothing onto the demand — the omitted quantity stays exactly where it was and re-enters aggregation in the next operation — so it is not a roll over and not the exclusion an operation compensation performs, which acts on demand already batched.
_Avoid_: Exclusion, skip, cancellation

**Administrative window**:
The period while every live supplier order of an operation is still pending, during which the operation can be compensated. A supplier order already cancelled through the supplier loop does not close the window.
_Avoid_: Grace period

**Operation compensation**:
The administrative undo of an executed operation: its lots, lot items and supplier orders are cancelled, the roll overs it created are cancelled, the roll overs it consumed return to open, and the demand re-enters aggregation. Records are never deleted.
_Avoid_: Rollback, reversal, revert

**Lot**:
A supplier-scoped grouping of aggregated demand inside one operation.
_Avoid_: Batch, package

**Lot item**:
A supplier-facing requested line inside a lot.
_Avoid_: Package item, customer item

**Demand allocation**:
The quantity bridge that connects a customer request to a supplier-facing lot item.
_Avoid_: CartItemLotItem, customer item

**Supplier order**:
The per-supplier commercial order that requests one or more lots from a wholesale supplier. It is the command aggregate of the supplier loop: request, confirmation, and cancellation are commanded here and cascade to lots and lot items.
_Avoid_: Purchase order, wholesale order

**Supplier dispatch**:
The announced sending of goods for a supplier order. Registering it creates an internal shipment and its consolidated inbound package; a separate action confirms the departure. A supplier order may have several dispatches.
_Avoid_: Delivery note, remito

**Receipt discrepancy**:
The gap between the quantity a dispatch declared and the quantity actually received. It is absorbed onto specific demand allocations and becomes a post-allocation roll over with a mandatory reason, never a silent delta.
_Avoid_: Faltante, merma, shortfall

**Package**:
A physical package moving sourced quantity in a single leg, at the granularity the team chooses to trace — one consolidated package per supplier order by default, split into the real bundles when the detail matters.
_Avoid_: Shipment, carrier order, logical package

**Package leg**:
The direction a package moves: inbound (supplier to destination) or outbound (destination to end user). Quantity conservation is checked per leg.
_Avoid_: Generation, direction

**Package line**:
The quantity of a lot item represented inside a package.
_Avoid_: Lot item, package allocation

**Packaged allocation**:
The quantity bridge that connects a demand allocation to a package line.
_Avoid_: PackageAllocation, package line

**Fractionation**:
The destination-side action that turns received inbound quantity into outbound packages, one per customer by default, over a selection of received inbound packages. It creates outbound records and leaves the inbound ones as arrival history; it may run in several passes as goods arrive. Spanish-facing UI labels it "Fraccionamiento".
_Avoid_: Repackaging, splitting

**Package promotion**:
Reassigning a mono-customer inbound package to the outbound leg while preserving its physical identity, used when the supplier already fractionated per customer. The package returns to ready-for-shipment: its received status recorded the inbound arrival, not the outbound one.
_Avoid_: Re-shipment

**Package split**:
Dividing one package into several so the records match the real physical bundles. It changes how quantity is grouped, never how much is packed.
_Avoid_: Fractionation, package promotion

**Shipment**:
A movement record for packages, either between internal locations or toward the end user.
_Avoid_: Package, carrier order

**Delivery mode**:
How an outbound package reaches its customer: home delivery and pickup point both travel on an end-user shipment and are distinguished by the shipment's recorded mode, while depot pickup is the absence of a shipment. Spanish-facing UI labels it "Modo de entrega".
_Avoid_: Shipping method, delivery type

**Pickup point**:
An admin-managed place — address, opening hours and instructions — that an end-user shipment travels to and where each customer collects their own package afterwards. Customers pick one at checkout. Its arrival is not a handover, so every package on it still needs its own delivery confirmation. Distinct from the internal warehouse. Spanish-facing UI labels it "Punto de retiro".
_Avoid_: Depot, warehouse, destination, centro de retiro

**Delivery preference**:
The delivery mode — and, for a pickup point, which one — a customer picks at checkout and the order stores. An end-user shipment may only carry packages whose order preference matches its mode and pickup point. An admin changes it only on the order ("Cambiar entrega"), with a reason the customer reads in their journey, and only while none of the order's packages is on an end-user shipment. Depot pickup needs no change. Distinct from the delivery mode the shipment actually records. Spanish-facing UI labels it "Entrega".
_Avoid_: Delivery mode (for the customer's choice), shipping option

**Package recovery**:
Returning a delayed package to the state it was in before the disruption — waiting at the destination if it had not left, moving if its shipment already departed. Spanish-facing UI labels it "Recuperar".
_Avoid_: Retry, un-delay

**Carrier**:
A logistics provider that moves shipments. Code, URLs, and data keep `carrier`; Spanish-facing UI labels it "Transportista".
_Avoid_: Courier, shipping company

**Carrier order**:
The booking of a carrier to move one or more shipments, carrying the carrier's own reference. It records the contracting, never the goods: quantity, packages and delivery evidence stay on the shipments it groups, and it publishes no fulfillment fact of its own. Spanish-facing UI labels it "Orden de transporte".
_Avoid_: Freight order, carrier booking, shipment

**Delivery confirmation**:
The per-package action recording the physical handover of an outbound package to its customer. Automatic for home delivery, where the shipment's arrival confirms every package it carries; explicit for depot pickup and pickup point, where each customer collects separately. Spanish-facing UI labels it "Confirmar entrega".
_Avoid_: Proof of delivery

**Order closure**:
The derived commercial close of a user order: completed once every one of its items reached a terminal fulfillment state and at least one was delivered, cancelled when all of them ended cancelled. It is never set by hand and never overrides a state the payment domain owns.
_Avoid_: Order completion, manual close

**Roll over**:
Quantity that dropped out of the current fulfillment path and must be rebatched or otherwise resolved.
_Avoid_: Remainder, leftover, silent quantity delta

**Demand conservation**:
The invariant that every unit of paid demand is always in exactly one active place — unallocated original demand, an open roll over, or a live allocation — or in an audited terminal resolution.
_Avoid_: Quantity balance

**Cut absorption**:
The reassignment of a supplier's shortfall onto specific demand allocations, LIFO by payment date by default and manually adjustable per allocation.
_Avoid_: Prorating, reallocation

**Write-off**:
The terminal follow-up of a failed package or shipment that converts the affected quantity into a post-allocation roll over with a reason. Spanish-facing UI labels it "Dar de baja".
_Avoid_: Loss, shrinkage

**Fulfillment lineage**:
The traceable path of a customer request through aggregation, sourcing, packaging, shipment, and delivery. Concretely: rollovers, lot-item allocations, and order items. Tracking events are **history, not lineage** — an item added and then removed by an admin carries an `addedToCart` event and has no lineage at all. Encoded in `hasFulfillmentLineage` (`operations-cart.data.ts`).
_Avoid_: Order status, shipment status, tracking events

**Operational state**:
The state that answers where demand is inside sourcing, packaging, shipment, and delivery.
_Avoid_: Commercial state, request state

**Operational diagnostic**:
A read-only signal with a stable code and severity that compares operational records, quantities, and statuses to reveal missing evidence or inconsistent fulfillment lineage.
_Avoid_: Correction, mutation, action

**Effect disclosure**:
What a lifecycle command states before it runs and confirms after: the records it changes, the demand it moves, what the customer will see, how it is undone, and which action comes next. Declared as data anchored to the transition ladders and the domain events rather than written as prose per dialog, so a ladder change breaks a test instead of leaving a screen lying. Spanish-facing UI labels it "Qué va a pasar".
_Avoid_: Warning, confirmation copy, aviso, disclaimer

**Applied effects**:
The summary a quantity-moving command returns describing what it actually did, as opposed to what its effect disclosure announced. It exists only where the admin's own input decides the outcome — a partial supplier confirmation, a receipt with a shortfall — and is the command's own report, never a re-read of the record afterwards.
_Avoid_: Result, response, mutation output

**Fulfillment exception**:
A derived condition: demand whose lineage has a delayed or failed package or shipment touching live quantity. It clears automatically when the records recover or the quantity is rerouted.
_Avoid_: Incident, error state

**Aggregate status**:
A summary status intended for display, recomputed from the live operational records that back it instead of being carried forward by the events that moved it.
_Avoid_: Source of truth, proof, event-carried status

**Fulfillment journey**:
The staged, display-oriented progression of a customer request through fulfillment, computed from tracking events (history). Stages read completed, current, pending, or skipped; deviations surface as notices and a terminal outcome, never as stages. Spanish-facing UI labels it "Recorrido".
_Avoid_: Timeline, event log, fulfillment lineage

**Journey stage**:
One step on a journey's fixed axis. The admin journey has ten stages mapped 1:1 to happy-path fulfillment statuses; the customer journey regroups them into eight that follow the physical route: "Pedido confirmado", "Esperando el cierre", "Confirmación del proveedor", "En manos del transporte" (the supplier dispatch is registered), "En viaje", "Preparando tu pedido" (arrived in Ushuaia, being fractionated), "Listo para entregar" (an outbound package exists) and "Entregado". The current stage carries one line of detail, which may vary with the admin status inside it and, for "Listo para entregar", with the order's delivery preference. Spanish-facing UI labels it "Etapa".
_Avoid_: Status, operational state

**Journey notice**:
A deviation or annotation attached to the journey stage that was current when it happened — rollover, exception, cancellation, or quantity change. Spanish-facing UI labels it "Aviso".
_Avoid_: Warning event, error

**Order journey**:
The customer-facing roll-up of one submitted order's item journeys: a single eight-stage track for the whole order, plus each product's own stage and notices. When the items are at different stages the track follows the stage most of them share and says how many are there. Spanish-facing UI labels it "Seguimiento del pedido".
_Avoid_: Order timeline, tracking screen

**Customer order status**:
What a customer is told about an order as a whole, apart from its journey: waiting for the payment, under way, or delivered. It is read from the order's commercial status, and the admin keeps its own labels for the same statuses. Spanish-facing UI labels them "Esperando tu pago", "En curso" and "Entregado".
_Avoid_: "Pendiente", "En procesamiento", "Completado" on customer screens

### Catalog and cart (customer-facing)

**Catalog**:
The customer-facing set of purchasable products, each surfaced with its current client terms. Distinct from the internal admin Product record.
_Avoid_: Store, product list

**Category**:
The catalog group a product belongs to, such as "Frutos secos" or "Suplementos", with the position it is listed in. Every product has exactly one; an admin maintains them, and an inactive or deleted category is hidden from customers while its products stay purchasable. The storefront navigation lists active categories with a currently purchasable product, in their configured order, and opens the catalog filtered by that category. It may record the background color of its product photos, which only tints the illustrative legend. Not the heading of a supplier's price list, which only feeds the mapping. Spanish-facing UI labels it "Categoría".
_Avoid_: Rubro, family, heading

**Product description**:
A short note on a product's quality and uses, at most 200 characters, written by CoCo and kept on the product by an admin. Customers read it only in the product detail, right under the name; catalog cards and the order lines never show it. One that is missing or only repeats the product name is not shown. Spanish-facing UI labels it "Descripción".
_Avoid_: Ficha técnica, product copy

**Illustrative legend**:
The "Imagen ilustrativa" caption the storefront draws over large product photos — catalog and home cards, the home spotlight, the product detail's main photo and the admin preview — never over thumbnails or a missing photo. It is drawn on screen, not stamped into the stored file, so a downloaded photo lacks it. Its tone is a dark shade of the product's category photo background color, or neutral gray when the category has none or is hidden from customers. Spanish-facing UI labels it "Imagen ilustrativa".
_Avoid_: Watermark, marca de agua, stamped image

**Featured item**:
One entry of the home's featured section: a current catalog product or a combo. An admin puts it on the featured list, in the order they choose. Only products can also come from the offers ranking, which fills the places the list leaves free unless the admin turns the fill off. A featured combo brings its whole combo group onto one card, and two combos of the same group never take two cards. Nothing on the list is shown without a price: a product without current terms, or a combo with none of its products available, is skipped. The section has as many places as the admin sets, and list entries past them are not shown until places are added or entries above are removed; the admin marks them "No entra". The section title is fixed, whatever the ranking criterion. Spanish-facing UI labels it "Destacado" and the section "Destacados".
_Avoid_: Featured offer, oferta destacada, pinned offer, promotion, operation, oferta protagonista, pedido abierto

**Combo**:
A named set of catalog products, each in the quantity the combo states, that a customer adds to the order in one action. An admin configures it with an optional description and an optional number of people it serves, and the quantities are checked against each product's minimum and step when saved. Each product goes in as its own order line at its own current price, added to whatever the order already holds, and the customer can change or remove it afterwards. A combo has no price or stock of its own (ADR 0014): what the card shows is the sum of today's prices of the products available now. A product without current terms is left out with an "Esta semana no está" notice, and a combo with none available is not shown. Featuring it on the home is a separate decision from creating it, and combos appear nowhere else for customers. Spanish-facing UI labels it "Combo".
_Avoid_: Pack, kit, bundle, promoción, combo size, tamaño, variante

**Combo group**:
The combos an admin gathers under one group name so the home shows them on a single card, with a selector by number of people ("1 persona", "2 personas"). Within a group, every combo states its number of people and no two share it. Featuring or spotlighting any combo of a group shows the whole group on that card, opened on that combo. A combo without a group is a card of its own; one that states people reads "Para 2 personas". Spanish-facing UI labels it "Grupo".
_Avoid_: Familia, combo base, combo size, tamaño, variante

**Home spotlight**:
The single product or combo the home leads with, in its own band right above the featured section. It is an admin's pick or, when nobody picked one and the ranking fill is on, the top of the offers ranking. It is excluded from the featured section, and a spotlighted combo takes its whole combo group with it, so nothing appears twice on the page. The band's badge reads "Destacado"; the admin calls it "Banda destacada".
_Avoid_: Oferta protagonista, hero offer, featured item, producto destacado

**Offers ranking**:
The order in which current products that are not on the featured list compete for the places the list leaves free in the featured section: by money saved against the market price, by offer discount, or by order volume (paid orders per product over a recent window), whichever criterion the admin selected. It ranks products only, never combos, and it is a fill the admin can turn off. Terms missing the criterion's input rank last.
_Avoid_: Sort, top offers, query

**Weekly closing**:
The weekday and time, in Argentina time, at which customers are told the week's orders close, and the next instant it falls on. Anything paid before it is presented as joining that week's wholesale purchase. It is informative only: nothing in ordering, payment or operations decides anything from it, and an admin still launches each operation by hand after the closing. Screens only display it or propose it — the transfer instructions' target date, and the window and pending-transfer warning a new operation starts from. An admin configures it in one place; the storefront countdown, the home copy, the product detail, the order page and an order still waiting for it all derive from it. The exact closing instant already counts as closed. Spanish-facing UI labels it "Cierre semanal"; the customer countdown reads "Cierre del pedido".
_Avoid_: Deadline, cutoff, operation, ventana de compra, fecha límite

**Delivery lead time**:
The range of days, counted from a weekly closing, that customers are told an order takes to arrive ("7 a 10 días"). It is a promise shown in copy, configured beside the weekly closing, not a computed date or a tracked commitment. Spanish-facing UI labels it "Plazo de entrega".
_Avoid_: ETA, delivery date, SLA

**Favorite**:
A catalog product a customer saved with the heart, for the purchase they repeat each week. It belongs to the customer's account, so saving needs a session; a guest's tap is kept while they sign in and saved when they return. Saving twice keeps one. A favorite outlives the product's terms: "Mis favoritos" shows a product without current terms dimmed, with "Esta semana no está" and no cart button. Nothing in ordering or operations reads it. Spanish-facing UI labels it "Favorito" and the page "Mis favoritos".
_Avoid_: Wishlist, lista de deseos, guardados

**Similar product**:
Another current catalog product proposed alongside the one a customer is looking at, related by shared category first, shared brand second and shared unit third; inside each tier, products whose names share more words come first (the other sizes of the same product), then the closest in price. The relation is derived, not declared: nothing in the data marks two products as similar. Never padded with unrelated products. Spanish-facing UI labels it "Productos similares".
_Avoid_: Related product, recommendation

**Client terms**:
The active customer-facing commercial terms for a product: unit price, minimum order quantity, optional step and maximum, optional market price, optional offer discount, currency, and validity window. The minimum and step prices are stored beside them but derived from the unit price, never entered. The single price source for catalog and cart; a price change edits them in place, because closing them invalidates open carts.
_Avoid_: Pricing, price terms

**Unit price**:
The price charged per unit of a product (per kg, per jar) under its client terms, and the only client price an admin enters: a line totals unit price × quantity, with the offer discount applied. The MOQ price and step price are derived from it. Legacy terms without one fall back to MOQ price ÷ MOQ. Spanish-facing UI labels it "Precio por unidad".
_Avoid_: Reference price, refPrice, precio de referencia, MOQ price

**Step price**:
The offer price of one step of quantity: unit price × step, with the offer discount applied. It is a product card's headline price, labelled by the step it buys: weights keep the amount ("por 500 g", "por kg"), packaged products name only the container ("por bidón", "por 6 frascos"), because the size is already in the product name.
_Avoid_: Block price, MOQ price, precio del bloque

**Comparison price**:
The offer price per kg or per litre, shown beside the step price so customers can compare products sold in different steps and packages. For products sold by weight it is the unit price; for products sold by the unit it is read from the presentation size, and it is left out only when that size can't be read. It shows even when it equals the step price (a 1 kg or 1 L step), so every card carries the same yardstick. Spanish-facing UI shows only the amount and its measure ("$ 22.600 / kg").
_Avoid_: Reference price, precio de referencia, unit price

**Price sheet**:
The spreadsheet an admin downloads to update the unit price and category of existing products in bulk, then uploads edited. Rows match products by id and never create one. It applies all or nothing after a preview: one row error blocks the whole file, rows that change nothing are ignored, a variation above ±30 % is flagged without blocking, and the apply is refused if prices or categories moved since the preview. Prices are edited on the current client terms in place. Spanish-facing UI labels it "Planilla de precios".
_Avoid_: Price list, import, lista de precios

**Market price**:
The per-unit price the same product sells for outside Coco, loaded by an admin; it feeds the market-saving offers ranking and is not shown to customers. It is never charged and never prices a cart. Spanish-facing UI labels it "Precio de góndola".
_Avoid_: Reference price, list price, precio de referencia

**Market saving**:
What a customer saves per unit, and per MOQ block, by buying at the offer price instead of the market price. It exists only when the market price beats the offer unit price; otherwise nothing is claimed. Customer views hide it for now (one code switch); it still drives the market-saving ranking. Spanish-facing UI labels it "Ahorro".
_Avoid_: Discount, descuento, savings claim

**Offer discount**:
A percentage on client terms that lowers what the customer actually pays, applied to the unit price and therefore to any quantity. It has no validity of its own — it lives and dies with the terms that carry it (ADR 0008). Distinct from the transfer discount, which depends on how the customer pays and stacks on top of it. Spanish-facing UI labels it "Descuento".
_Avoid_: Promotion, coupon, campaign, transfer discount

**Offer price**:
The amount a customer pays once the offer discount is applied to the client terms. Computed in one place, so it is identical in the catalog, the cart, the checkout snapshot and a Mercado Pago payment. An external payment may charge less, because the transfer discount comes off the order total, never off this price (ADR 0013). Spanish-facing UI labels it "Precio oferta".
_Avoid_: Final price, sale price, discounted price, total operación

**MOQ (minimum order quantity)**:
The smallest purchasable quantity of a product, in its unit: 0,5 for products sold by the kg, 1 for products sold by the unit. Above it the quantity grows by the step, which the admin form proposes equal to the minimum; both are kept as separate fields. Priced like any quantity, unit price × quantity. Spanish-facing UI labels it "Mínimo".
_Avoid_: Batch size, block

**Presentation**:
The package a customer buys a product sold by the unit in: a container from a closed list (botella, bidón, frasco, bolsa, paquete, unidad) plus a free-text size ("0,5 L", "370 g"). Quantities are counted in it with automatic plural ("2 frascos 370 g"); without one a piece counts in "unidad"/"unidades". Weight units (kg, gr, lb) never carry one. The order snapshot freezes it; older orders show the unit. Spanish-facing UI labels it "Presentación". Distinct from the supplier presentation, how the supplier packs it, which lives on the supplier terms and is admin-only.
_Avoid_: Format, envase (for the whole presentation), supplier presentation

**Fixed quantity**:
Client terms with no step: the MOQ is the only purchasable quantity, so the customer cannot raise or lower it. Spanish-facing UI labels it "Cantidad fija".
_Avoid_: Fixed pack, cantidad cerrada

**Cart**:
A customer's open collection of items before checkout; it becomes a submitted user order when paid. Spanish-facing UI labels it "Carrito" ("Tu carrito") and adding to it reads "Agregar al carrito"; "pedido" is kept for what the customer confirmed ("Pedido #226") and the paid orders listed under "Mis pedidos". It reverses the October 2026 choice of "Tu pedido" for the open cart.
_Avoid_: "Tu pedido" for the open cart, basket, "sumar" for adding products

**Mini-cart**:
The slide-over cart preview opened from the navbar cart icon. Adding a product never opens it: the navbar count and a brief notice confirm the add. A quick view that complements, and never replaces, the full cart page. Spanish-facing UI titles it "Tu carrito".
_Avoid_: Cart drawer, cart popover

**Checkout**:
The step that turns a cart into a submitted order plus a payment attempt. It has no screen of its own: on the cart page ("Tu carrito") the customer chooses the delivery preference and the payment method, accepts the terms, and confirms. Single-currency, with prices and quantities snapshotted at confirmation. Confirming carries the amount the screen showed for the chosen payment method. A new payment attempt is refused if the amount changed since then, so the customer never pays a figure they did not see. The cart is the live source of truth up to the moment the customer confirms; from then on it is at checkout and frozen against edits, because the order snapshot references it (ADR 0015).
_Avoid_: Order placement, purchase flow, checkout page

**Order number**:
The short number that identifies a submitted order to its customer ("Pedido #226"), and the base of the transfer reference they write in the transfer concept ("COCO-226"). It is the order's own sequential id, so it never changes while the order lives. The long order code ("ORD-…") stays for the admin and is never shown to customers. Spanish-facing UI labels it "Pedido #N".
_Avoid_: Order code, código de pedido, número de operación

**Leave checkout**:
The explicit way back from a confirmed order that still waits for its payment to an editable cart: it cancels the live order and its pending payment attempt and returns the cart to pending. It is the only exit from at-checkout other than a completed payment, which is why changing products after confirming is offered as leaving rather than as a direct edit. Blocked while a payment is in process or a receipt was declared. Spanish-facing UI labels it "Volver a editar el pedido".
_Avoid_: Cancel checkout, abort checkout, unfreeze

**Repeat order**:
Putting the products of an earlier order back into the customer's open cart, at today's client terms. The customer picks which products in a dialog that shows today's price and marks those no longer purchasable; the chosen quantities add to what the cart already holds, adjusted to the minimum, step and maximum. The earlier order and its snapshots never change, and nothing is confirmed: the result is an ordinary editable cart that goes through checkout as usual. Not offered on a pending order, and refused while another order is waiting for its payment, so it never cancels a payment the way editing does. Spanish-facing UI labels it "Repetir pedido".
_Avoid_: Repetir compra, reorder, duplicate order, clone order

### Customer help

**Tutorial**:
The guided walk-through of a whole purchase along the happy path (catalog, the order page where the customer finishes, payment, my orders and order tracking), played on fixed example data in simulated screens. It never reads or writes the customer's real cart, addresses, orders or payments, so it can show stages the customer has not lived yet. It comes in an express and a complete version over the same scenes. Spanish-facing UI labels them "Tutorial rápido" and "Tutorial completo".
_Avoid_: Onboarding, tour, demo, recorrido (that word belongs to order tracking)

**Tutorial invitation**:
The one-time, non-blocking offer to start the tutorial that a signed-in customer gets on the first storefront page that isn't sign-in, the order page where they finish, or a payment return page. Either answer, picking a version or declining, settles it for that user on every device. The tutorial stays available from the help menu. Spanish-facing UI titles it "¿Primera vez en Coco?".
_Avoid_: Onboarding popup, welcome modal

### Trial stage

**Trial stage**:
The period, switched on and off by an admin, during which only enabled people may confirm orders; everyone else can browse and fill a cart. Admins can always confirm. Switching it off opens confirmation to every active customer without touching the waitlist. Spanish-facing UI labels it "Etapa de prueba".
_Avoid_: Beta, soft launch, preventa

**Waitlist entry**:
A person who asked, without needing an account, to take part in the trial stage: name, email, an optional WhatsApp number and when they signed up. One entry per email, compared without case. Spanish-facing UI labels the person "Anotado" and the list "Primera etapa".
_Avoid_: Lead, subscriber, registro, usuario

**Purchase enablement**:
An admin's mark on a waitlist entry that lets whoever signs in with that same email confirm orders while the trial stage is on. It is matched on the sign-in email, never on a user record, so a person can be enabled before they ever sign in; an admin corrects the entry's email when the person signs in with another one. Spanish-facing UI labels it "Habilitado para comprar".
_Avoid_: Whitelist, allowlist, invitación, acceso anticipado

### Legal and site content

**Supplier application**:
A request a prospective supplier sends from the public supplier page, which an admin reviews and marks as contacted. It is not a supplier until an admin creates one. Spanish-facing UI labels it "Solicitud de proveedor".
_Avoid_: Supplier lead, partner request

**Legal document**:
A published version of a customer-facing legal text — terms and conditions, privacy, returns — held in the database with its version number, its body in Markdown, and its active flag. At most one version of each kind is active, and only the active one is ever rendered (ADR 0009). Its body names the weekly closing, the delivery lead time and the transfer discount through placeholders resolved from their settings when shown, so changing a setting never needs a new version. Spanish-facing UI labels it "Documento legal" and the terms "Términos y condiciones".
_Avoid_: Página legal, contenido, TyC, términos del pedido

**Terms acceptance**:
The record that a customer agreed to one specific version of the terms at checkout: the order keeps that version's id alongside its text as the customer read it, placeholders already resolved, so publishing a new version or changing a setting never rewrites what was already agreed.
_Avoid_: Terms snapshot, consent, aceptación

### Internal QA tracking

**QA ticket**:
The tracked record of one manual QA test case: its steps, its expected result, the state it reached, who took it, and the finding. It merges the specification and the work item into one record — there is no separate test-case entity. Spanish-facing UI labels it "Ticket de QA".
_Avoid_: Caso de prueba, test, bug, issue

**QA pass**:
One sweep of the QA tickets by a tester. It is deliberately not a record: a ticket carries a single live state that the next pass overwrites, and the history of who changed what lives in the audit log. Spanish-facing UI labels it "Pasada de QA".
_Avoid_: Run, execution, ciclo

**QA evidence**:
The current material supporting a QA ticket's observed result: up to five JPEG, PNG, or WebP images of 2 MiB each, one console log, and one network log of 1 MiB UTF-8 each. Images persist immediately when uploaded; the result and both logs persist together. Evidence is private to active admins, never appears in list or audit payloads, and belongs to the ticket's single live pass rather than an execution history. Image content is stored temporarily as base64 in the isolated `qa_ticket_evidence` table; increasing limits or broadening access requires a storage decision first. Spanish-facing UI labels it "Evidencia de QA".
_Avoid_: Attachment history, public upload, QA run artifact

**QA clarification**:
The state a QA ticket reaches when its own definition does not allow executing it or deciding pass/fail deterministically — a missing datum, precondition, step, location, or oracle to compare against. It is neither blocked (which assumes the definition is sufficient and blames the environment, data, or a dependency) nor failed (which requires the flow to have run and diverged). The reason is mandatory and lives in the ticket's notes; evidence stays optional, the tester who spotted the ambiguity keeps the ticket, and taking it back is the existing claim, which moves it to in progress. Spanish-facing UI labels it "Requiere aclaración".
_Avoid_: No se entiende, ambiguo, bloqueado

**QA re-test**:
The state of a QA ticket whose defect was corrected, or whose requested change was implemented, after its last run, so it waits for a tester to run it again. It differs from pending, which means the ticket was never run against its current definition, and from passed, which a tester or an automated check must still earn. Spanish-facing UI labels it "Re-test".
_Avoid_: Reabierto, pendiente de nuevo, retest pendiente

**Regression path**:
The subset of QA tickets that form the end-to-end happy path, marked on the ticket so a tester can run the short sweep instead of all of them. It is a property of the ticket, not a separate suite.
_Avoid_: Smoke suite, happy path suite

### Admin reference and shell

**Glossary**:
The in-app reference that answers, for one domain word, what the UI calls it, what the code calls it, and what the database calls it. It is a read-only view over hand-curated data, not the canonical source of the language — this file is. Its entries stay code-owned: the only thing the app writes beside them is a glossary proposal. Spanish-facing UI labels it "Glosario".
_Avoid_: Diccionario, ayuda, documentación

**Glossary entry**:
One consultable unit of the glossary: a domain concept, an entity, or a status value, carrying its Spanish label, its definition, its occurrences in code and database, and the synonyms this project avoids. A single entry may cover several occurrences when the same label and meaning repeat across entities.
_Avoid_: Término, definición, fila

**Occurrence**:
One concrete place where a glossary entry materializes — a Prisma model and its table, or an enum value and the column that stores it. It is what makes an entry actionable in a SQL console; the entry itself is the meaning.
_Avoid_: Referencia, ubicación, mapeo

**Glossary proposal**:
A recorded request to rename or redefine one glossary entry: who asked, which part of the entry is questioned, the text proposed, and an optional reason. It never edits the entry — accepting one commits to a code change in the glossary dataset and in this file, which is why it carries an "applied" state of its own (ADR 0007). Spanish-facing UI labels it "Propuesta de cambio".
_Avoid_: Sugerencia, pedido, ticket de glosario

**Operation board**:
The admin's home screen: every record of the fulfillment flow that waits for an admin action, grouped by station in the order of the process, each with its next step. It is a view computed from live records and the transition maps; it stores nothing of its own. Spanish-facing UI labels it "Tablero de operación".
_Avoid_: Dashboard, flujo, kanban, panel de control

**Station**:
One fixed division of the operation board: a place in the process where an admin acts. There are six, in order — "Pagos", "Cierre de la semana", "Proveedor", "En viaje", "Fraccionamiento" and "Entrega" — and a record sits in one of them or in the attention block, never in two. Distinct from a journey stage, which describes what the customer reads about one item. Spanish-facing UI labels it "Estación".
_Avoid_: Etapa, paso, columna, fase

**Pending item**:
A record shown in a station because a command is available on it right now. It leaves the station when that command runs, without anyone marking it done. Spanish-facing UI labels it "Pendiente".
_Avoid_: Tarea, ticket, to-do

**Next step**:
The one happy-path command highlighted for a record, on the operation board and in the record's detail, picked from its available actions by a declared priority. The record's other commands stay reachable as "Otras acciones". Spanish-facing UI labels it "Siguiente paso".
_Avoid_: Acción principal, CTA, acción sugerida

**Attention block**:
The part of the operation board for records that left the happy path and need a decision: delayed or failed shipments and packages, failed operations, open roll overs the last operations did not take, and any critical operational diagnostic. Warnings and recent roll overs stay out. Spanish-facing UI labels it "Requiere atención".
_Avoid_: Excepciones (a fulfillment exception is the derived condition), alertas, incidencias

**Action family**:
The presentation class of a command, fixed per command and shown the same way on every admin surface through its icon and button style. There are five: "advance" (moves the record along the happy path), "remedy" (brings an off-path record back), "exception" (takes a record off the happy path), "destructive" (cancels or writes off) and "neutral" (reorganizes without changing the stage). It is presentation only — availability and the next step come from the transition maps. Spanish-facing UI labels it "Familia de acción".
_Avoid_: Tipo de acción, categoría, severidad

**Quick action**:
An admin shortcut reachable from the floating button regardless of the page in view. Today the only one opens the glossary. Spanish-facing UI labels it "Acción rápida".
_Avoid_: Atajo, herramienta, shortcut
