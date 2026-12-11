# Plan de implementación: Tablero de operación, detalle de registros y componentes base del admin

> **Estado:** plan acordado en feature-grill el 2026-12-11. Fase 0 entregada el 2026-12-11 (prototipo en `docs/prototypes/admin-tablero/`); variante elegida: D (ver §15). Fases 1 a 6 implementadas el 2026-12-11 en la rama `admin-tablero-de-operacion` (ver §18); falta el recorrido manual en navegador (1440 px y 390 px).
> **Base:** `main` con WP5 (`qa-2026-12-wp5-terminos`) ya mergeado. Ese WP toca `src/features/admin/shell/admin-nav.ts`; si todavía no entró, frenar y avisar.
> **Glosario:** los términos nuevos ya están en `CONTEXT.md` (§13).
> **ADR:** ninguno. Todo lo decidido es UI reversible sobre comandos que ya existen.

## 1. Objetivo y resultado

- **Hecho significa:**
  - `/admin` muestra el **Tablero de operación**: seis estaciones en orden de proceso más el bloque "Requiere atención", cada una con sus pendientes y el botón del siguiente paso.
  - Una compra semanal se puede llevar de punta a punta (verificar transferencia → ejecutar → solicitar → confirmar → registrar despacho → confirmar salida → recibir → fraccionar → armar envío → entregar → confirmar entrega) sin salir de `/admin` y sin navegar a otra pantalla.
  - El detalle de Operaciones, Órdenes de proveedor, Envíos, Paquetes, Lotes y Pagos tiene una misma estructura: estado, progreso, siguiente paso destacado, otras acciones agrupadas y relacionados con enlace. En escritorio se abre como hoja lateral.
  - Todo registro del flujo se nombra igual en tablero, listas y detalle: el ícono de su entidad (el de su entrada en el menú lateral) y su código, como enlace a su detalle.
  - Todo comando se ve igual en tablero, listas, menús y detalle: un ícono fijo y el color de su familia.
  - El tablero y los diálogos de acción se usan bien en un celular de 390 px.
  - La carpeta `src/components/ui` gana variantes y piezas nuevas sin que cambie una sola pantalla de la tienda.
- **Por qué:** la información y los comandos ya existen, pero las acciones están en el pie del diálogo de detalle de cada pantalla. Recorrer una compra exige unas 5 pantallas y no hay ninguna vista de qué espera acción.
- **Para:** agente de código / desarrollador.
- **Documento de diseño previo:** ninguno. Respeta `docs/architecture/features/fulfillment-lifecycle-actions.md` (serie cerrada) y `docs/fulfillment-reference.md`. Continúa `docs/plans/admin-shell-navigation-redesign.md` y `docs/plans/admin-content-ui-redesign.md`, ambos ejecutados.

## 2. Alineación alcanzada

| Tema | Decisión | Origen |
| --- | --- | --- |
| Eje de la superficie de flujo | Tablero por estación, transversal a las semanas. No es por operación ni por pedido | Flavio |
| "Consolidar el lote" | Es **ejecutar la operación**. No existe ni se crea una acción "consolidar"; `package.consolidate` sigue diferido | Flavio + código |
| Estaciones | Seis, fijas y en este orden: Pagos, Cierre de la semana, Proveedor, En viaje, Fraccionamiento, Entrega. Más el bloque "Requiere atención" | Flavio |
| Nombres | "Tablero de operación", "Estación", "Pendiente", "Siguiente paso", "Requiere atención". "Etapa" queda reservada al recorrido del pedido | Flavio + `CONTEXT.md` |
| Ejecución de una acción | Se abre el mismo diálogo de comando que ya existe, con sus campos y "Qué va a pasar", sin salir del tablero. Al confirmar, aviso con el siguiente paso y el pendiente se mueve solo | Flavio |
| Ubicación | El tablero reemplaza el Inicio (`/admin`). Se mantiene el buscador de carritos; se elimina la grilla de accesos rápidos | Flavio |
| Dispositivo | Escritorio y celular por igual para el tablero y los diálogos de acción. Las tablas de las pantallas dedicadas siguen siendo de escritorio | Flavio |
| Componentes base | Aditivo: variantes y componentes nuevos en `src/components/ui`; ninguna variante existente cambia de aspecto. La tienda queda idéntica | Flavio |
| Pantallas dedicadas | Detalle nuevo en Operaciones, Órdenes de proveedor, Envíos, Paquetes, Lotes y Pagos, y botón de siguiente paso por fila. Carritos, Rollovers, Órdenes de transporte, Tracking y Notificaciones solo heredan componentes | Flavio |
| Estación Pagos | Transferencias con comprobante informado ("Verificar") y, plegado, el grupo "Esperando transferencia" ("Acreditar"). Mercado Pago no aparece | Flavio |
| Estación Entrega | Paquetes listos agrupados por forma de entrega; el botón del grupo abre el diálogo de envío con modo, punto y paquetes ya cargados. Debajo: envíos en curso y paquetes esperando retiro | Flavio |
| Requiere atención | Solo lo que pide una decisión: envíos y paquetes demorados o fallidos, operaciones fallidas, rollovers abiertos que las últimas operaciones no tomaron, y diagnósticos críticos. Los avisos y los rollovers recientes no entran | Flavio |
| Variante visual | D (`docs/prototypes/admin-tablero/variante-d.html`): una tarjeta por estación y una por pendiente; radios grandes, botones redondos y sombra suave | Flavio, 2026-12-11 |
| Muchos pendientes | Cada grupo muestra hasta 4 tarjetas, las más antiguas; el resto va debajo en una lista densa plegada («Ver n más en lista»). «Esperando transferencia» usa la misma lista | Flavio (la lista); tope de 4 y plegado por defecto son valor por defecto (§15) |
| Superficie del detalle | Hoja lateral en escritorio, con el tablero o la lista a la vista detrás; hoja desde abajo en celular. Vale para los registros de todas las estaciones | Flavio, 2026-12-11 |
| Estructura del detalle por entidad | Envío, paquete, orden de proveedor y operación: las cinco partes completas. Lote: su siguiente paso es un enlace a la orden de proveedor. Pago: diálogo de verificación con dos salidas, sin progreso ni siguiente paso único. Rollover: no se rehace | Flavio, 2026-12-11 |
| Identificación de entidades | Todo registro se nombra con el ícono de su entidad (el de su entrada en el menú lateral) y su código, como enlace a su detalle. Un solo color neutro: el color queda para estado y acciones | Flavio, 2026-12-11 |
| Lenguaje de acciones | Cada comando tiene un ícono fijo y una familia que decide su color: avanzar (relleno primario), remediar (relleno naranja `highlight`), excepción (contorno ámbar), destructiva (contorno rojo), neutra (contorno gris) | Flavio (la regla); familias y asignación son valor por defecto (§15) |
| Validación visual | Primera fase: prototipo HTML con 3 variantes en `docs/prototypes/`. Flavio elige antes de construir componentes | Flavio |
| Quién decide qué acción está disponible | El servidor, con las matrices de `fulfillment-transitions.ts`. La UI no deriva nada | código (ADR 0002, referencia §11) |
| Lotes | Siguen siendo de solo lectura (ADR 0003). Su "siguiente paso" abre la orden de proveedor que los comanda | código |
| Acciones en lote | No entran. Cada pendiente se resuelve con su comando | valor por defecto aceptado |

## 3. Alcance

- **Entra:**
  - Prototipo HTML del tablero y del detalle, en 3 variantes.
  - Módulo puro de siguiente paso y consulta agregada `admin.operationBoard.get`.
  - `availableActions` en los ítems de lista de orden de proveedor, envío y paquete.
  - Componentes base nuevos y variantes aditivas.
  - Referencia de entidad (ícono + código) y mapa único entidad → ícono, compartido con el menú lateral.
  - Ícono y familia por comando, junto a las etiquetas de cada entidad.
  - Extracción de los comandos de cada entidad a un hook reutilizable.
  - Tablero en `/admin`.
  - Detalle rediseñado y columna de siguiente paso en las cuatro listas del flujo.
  - Glosario de la app, referencia de fulfillment y casos de QA.
- **No entra (no hacer):**
  - Ningún comando nuevo, guard, escalera o cambio de esquema. Cero migraciones.
  - Acciones en lote (verificar varias transferencias, confirmar varias entregas).
  - Reestructurar Carritos, trazabilidad de carrito, Rollovers, Órdenes de transporte, Tracking o Notificaciones.
  - Cambiar el aspecto de una variante existente de `button`, `card`, `badge`, `dialog`, `sheet` o `table`.
  - Tocar cualquier archivo de la tienda (`src/app/(storefront)`, `src/features/` salvo `admin`).
  - Reordenar o renombrar el menú lateral, o cambiarle un ícono.
  - Recorrer Carritos, Rollovers, Órdenes de transporte, Tracking y Notificaciones para aplicarles la referencia de entidad o las familias de acción: las reciben solo donde ya usan un componente compartido que cambia (`CrudAvailableAction`).
  - Activar modo oscuro.
- **Diferido:**
  - Galería de componentes dentro del admin.
  - Migrar `TrackingJourneyStepper` y `OrderJourneyTrack` al `Stepper` nuevo.
  - Órdenes de transporte en el tablero (no publican hechos de fulfillment; siguen en su pantalla).
  - Contador de "Requiere atención" en el menú lateral.
  - Paleta de comandos (⌘K) para saltar a un registro.
- **No debe cambiar ni romperse:**
  - Cada diálogo de comando conserva sus campos, sus validaciones y su panel "Qué va a pasar".
  - Los avisos posteriores siguen saliendo de `buildAnnouncedToast` y `buildAppliedToast`.
  - Los enlaces profundos `?detailId=`, `?reviewId=` y `?<entidad>Id=` siguen funcionando.
  - Las redirecciones de URLs viejas que prueba `e2e/smoke.spec.ts`.
  - `pnpm fulfillment:e2e` y `pnpm db:seed-verify` siguen en verde donde hoy corren.

## 4. Contexto del sistema actual

**Dónde están hoy las acciones**

- Cada pantalla de operación es un único componente cliente que tiene adentro las consultas, las mutaciones, el estado de qué diálogo está abierto y los avisos:
  - `src/app/admin/(operation)/shipments/_components/shipments-client.tsx` (663 líneas)
  - `src/app/admin/(operation)/packages/_components/packages-client.tsx` (641)
  - `src/app/admin/(operation)/supplier-orders/_components/supplier-orders-client.tsx` (485)
  - `src/app/admin/(operation)/operations/_components/operations-client.tsx` (523)
  - `src/app/admin/(operation)/roll-overs/_components/roll-overs-client.tsx` (320)
  - `src/app/admin/payments/_components/payments-admin-client.tsx` (1294)
- Los diálogos en sí son componentes de presentación en `src/features/admin/crud/<entidad>/`: reciben `open`, el detalle, `onSubmit` e `isSubmitting`. No hay que reescribirlos.
- Los botones se pintan en el pie del detalle a partir de `availableActions`, todos con el mismo peso (`CrudAvailableAction`, `src/features/admin/crud/_components/crud-available-action.tsx`).

**Qué sabe ya el servidor**

- `src/shared/common/fulfillment-transitions.ts` calcula las acciones disponibles por entidad, cada una con `enabled` y `reason` en español: `operationAvailableActions`, `supplierOrderAvailableActions`, `shipmentAvailableActions`, `packageAvailableActions`, `lotAvailableActions`.
- Vienen en el ítem de lista para operación y lote, y **solo en el detalle** para orden de proveedor, envío y paquete.
- Cada comando declara su "Después: …" en los catálogos `*.effects.ts` (`next:` de `CommandDisclosure`).
- No existe ninguna consulta agregada de trabajo pendiente. Lo más cercano es `payment.getDeclaredTransfersSummary` (contador del menú).
- El patrón de lectura consolidada a imitar es la trazabilidad de carrito: `src/server/services/admin/cart-traceability.service.ts` carga y `cart-traceability.assembler.ts` arma con funciones puras y test.

**Piezas que el tablero reutiliza tal cual**

- `groupOutboundPackages` (`src/features/admin/crud/shipment/outbound-package-groups.ts`): ya agrupa paquetes de salida por punto de retiro, por pedido a domicilio y "Sin elección".
- `packageOrderSummarySchema` (`src/schemas/admin/package.schemas.ts`): cada paquete de lista trae cliente, preferencia de entrega y punto.
- `declaredTransferWhere` y `listPaymentAttempts` (`src/server/services/payments/payment.data.ts`).
- `suggestOperationWindow` (`src/server/services/operations/operation-window.ts`) y `aggregableCartItemWhere` (`operation-execution.service.ts`).
- `findStaleOpenRollOverThreshold` (`src/server/services/admin/operation.data.ts`): define "rollover que las últimas 2 operaciones no tomaron".
- `useIsMobile` (`src/hooks/use-mobile.ts`).

**Componentes base**

- `src/components/ui`: 32 archivos, estilo shadcn `radix-luma`, Radix, Tailwind v4 con tokens en `src/styles/globals.css`.
- `alert` solo tiene `default | destructive`. `card` tiene una sola forma (`rounded-4xl shadow-md`). `badge` no tiene tamaños.
- Faltan: progreso, fila de lista, spinner, kbd, radio, scroll-area, pasos genéricos, diálogo adaptable.
- Los tintes de estado están copiados a mano en seis lugares del admin (`crud-stats-cards.tsx`, `crud-detail.tsx`, `crud-effects-panel.tsx`, `late-transfers-notice.tsx`, `operation-review-dialog.tsx`, `external-attempt-actions.tsx`).

## 5. Enfoque y secuencia

1. **Prototipo primero** para fijar densidad, superficies y color antes de tocar código.
2. **Servidor y refactor en paralelo al prototipo.** El módulo de siguiente paso, la consulta del tablero y la extracción de comandos no dependen del aspecto.
3. **Refactor sin cambio visible antes del tablero.** Los comandos salen de cada pantalla a un hook; las pantallas dedicadas lo consumen y se comportan igual. Recién entonces el tablero monta los mismos hooks.
4. **El tablero no deriva nada.** Qué registro está en qué estación y cuál es su siguiente paso se decide en el servidor, en un armador puro con tests anclados a las matrices existentes.
5. **Detalle al final**, reutilizando las piezas que el tablero ya probó.

Dependencias entre fases:

```
Fase 0 (prototipo) ──► decisión de Flavio ──► Fase 2 ──► Fase 4 ──► Fase 5 ──► Fase 6
Fase 1 (servidor) ───────────────────────────────────────►┘
Fase 3 (hooks de comandos) ──────────────────────────────►┘
```

Las fases 1 y 3 pueden empezar sin esperar la decisión de la fase 0.

## 6. Supuestos

| Supuesto | Por qué es razonable | Qué lo invalida | Qué hacer si es falso |
| --- | --- | --- | --- |
| Hay decenas, no miles, de registros vivos a la vez | Etapa de prueba, un proveedor, una operación por semana | Una estación supera 25 pendientes de forma habitual | Ya previsto: tope de 25 por grupo y enlace "Ver todos" a la pantalla filtrada |
| El select de lista de paquetes alcanza para calcular `fractionableQuantity` y `distinctCartCount` | El detalle los calcula desde `packageLotItems` y sus asignaciones | El select de lista de `package.data.ts` no trae las asignaciones | Ampliar el select de lista con lo mínimo que piden `packageFractionableQuantity` y el conteo de carritos |
| El registro shadcn tiene `item`, `progress`, `scroll-area`, `kbd`, `spinner` y `radio-group` para `radix-luma` | CLI 4.10 instalada; son piezas estándar | El CLI no encuentra alguna | Escribirla a mano con el mismo patrón `data-slot` + `cn` del resto de la carpeta |
| Los diálogos de comando solo dependen de props | Es lo que muestran `shipment-create-end-user-dialog.tsx` y el resto | Alguno lee estado de su pantalla | Pasar ese estado por props desde el hook; no duplicar el diálogo |
| No hay e2e autenticado del admin | `e2e/` solo cubre la tienda y redirecciones | — | La verificación del tablero es unitaria más pasada manual (§11) |

## 7. Plan por fases

### Fase 0 — Prototipo visual
**Objetivo:** elegir la dirección visual con tres alternativas comparables.
**Tareas:** T0.1.
**Dependencias:** ninguna.
**Validación:** Flavio abre `docs/prototypes/admin-tablero/index.html`, elige una variante (o una mezcla) y la elección queda escrita en este documento (§15, bloqueante). **Cerrada el 2026-12-11: variante D.**

### Fase 1 — Servidor: siguiente paso y consulta del tablero
**Objetivo:** que una sola consulta devuelva las estaciones con sus pendientes y acciones.
**Tareas:** S1 → S2 → S3 → S4 → S5 → S6.
**Dependencias:** ninguna.
**Validación:** tests unitarios nuevos en verde; `pnpm typecheck`; la consulta responde en el entorno de desarrollo con datos de `pnpm db:seed:test`.

### Fase 2 — Componentes base
**Objetivo:** tener las piezas con las que se arman tablero y detalle.
**Tareas:** U1 → U2 → U3 → U4 → U5 → U6 → U7 → U8 → U9 → U10.
**Dependencias:** decisión de la fase 0.
**Validación:** `git diff` de `src/components/ui` no modifica clases de variantes existentes; la tienda se ve igual en home, catálogo, carrito y mis pedidos.

### Fase 3 — Comandos reutilizables
**Objetivo:** que los comandos de cada entidad se puedan lanzar desde cualquier pantalla.
**Tareas:** C0 → C1 → C2 → C3 → C4 → C5 → C6; C7 en cualquier momento.
**Dependencias:** ninguna (C6 usa el diálogo adaptable si la fase 2 ya está; si no, `Dialog`).
**Validación:** las pantallas dedicadas se comportan igual que antes (lista de regresión en §11); los archivos cliente bajan de tamaño.

### Fase 4 — Tablero en `/admin`
**Objetivo:** el tablero funcionando de punta a punta.
**Tareas:** B1 → B2 → B3 → B4 → B5.
**Dependencias:** fases 1, 2 y 3.
**Validación:** recorrido manual completo de una compra sin salir de `/admin`, en 1440 px y en 390 px.

### Fase 5 — Detalle de registros y listas
**Objetivo:** misma estructura de detalle en las seis pantallas del flujo.
**Tareas:** D1 → D2 → D3 → D4 → D5 → D6 → D7.
**Dependencias:** fases 2 y 3; D7 depende de B4.
**Validación:** cada detalle muestra un único siguiente paso destacado; todo relacionado es una referencia de entidad con enlace; clic en el código de un pendiente abre el detalle en la hoja lateral sin navegar.

### Fase 6 — Documentación y QA
**Objetivo:** dejar el vocabulario y las referencias al día.
**Tareas:** X1 → X2 → X3.
**Dependencias:** fases 4 y 5.
**Validación:** `pnpm test` (incluye el test de deriva del glosario) y `pnpm check`.

## 8. Desglose de tareas

### T0.1 — Prototipo HTML con tres variantes
- **Archivos:** `docs/prototypes/admin-tablero/index.html`, `shared.css`, `shared.js`, `variante-a.html`, `variante-b.html`, `variante-c.html` (todos `[NEW]`).
- **Cambio:** cada variante muestra, con los mismos datos de ejemplo, (1) el tablero con las seis estaciones y "Requiere atención", (2) el detalle del envío interno ENV-0031 con la estructura nueva y (3) el diálogo "Recibir" en celular. Tokens copiados de `:root` en `src/styles/globals.css`.
  - **A:** filas densas tipo lista sobre superficie plana, una columna.
  - **B:** una tarjeta por estación, pendientes como tarjetas internas.
  - **C:** dos columnas: riel de estaciones con contadores a la izquierda, contenido de la estación elegida a la derecha.
- **Imitar:** `docs/prototypes/checkout-seguimiento/` (índice + `shared.css` + una página por variante).
- **Aceptación:** las tres páginas se abren sin servidor, se ven bien a 1440 px y a 390 px, y usan solo colores de los tokens.
- **Trampas:** no usar datos reales de clientes; nombres y montos inventados.

### S1 — Módulo puro de siguiente paso
- **Archivos:** `src/shared/common/fulfillment-next-step.ts` `[NEW]`, `src/shared/common/fulfillment-next-step.test.ts` `[NEW]`.
- **Símbolos:**
  - `nextStepPriority`: por entidad, la lista ordenada de comandos del camino normal. `operation: ["execute"]`, `supplierOrder: ["request", "confirm", "registerDispatch"]`, `shipment: ["dispatch", "receive", "deliver"]`, `package: ["fractionate", "confirmDelivery"]`.
  - `remedyPriority`: lo mismo para el bloque de atención. `operation: ["rerun"]`, `shipment: ["recover", "retry"]`, `package: ["recover", "writeOff"]`.
  - `splitAvailableActions(entity, availableActions, { remedy?: boolean })` → `{ nextStep: AvailableAction | null; others: AvailableAction[] }`.
- **Cambio:** `nextStep` es la primera clave de la prioridad cuya entrada viene `enabled`. Si ninguna lo está, `null`. `others` conserva el orden que manda el servidor.
- **Depende de:** nada.
- **Aceptación:** el test verifica que toda clave de ambas tablas pertenece al tipo de comando de su entidad (`SupplierOrderCommandKey`, `ShipmentCommandKey`, `PackageCommandKey`, `OperationCommandKey`) y cubre un caso por estado del camino normal de cada entidad.
- **Trampas:** no importar nada de `server-only`; este módulo lo consumen servidor y cliente.

### S2 — `availableActions` en los ítems de lista
- **Archivos:** `src/schemas/admin/supplier-order.schemas.ts`, `shipment.schemas.ts`, `package.schemas.ts`; `src/server/services/admin/supplier-order.service.ts`, `shipment.service.ts`, `package.service.ts`; si hace falta, `package.data.ts`.
- **Cambio:** mover el campo `availableActions` del esquema de detalle al de ítem de lista (el detalle lo extiende, así que lo hereda). Calcularlo en `summarizeSupplierOrder`, `summarizeShipment` y `summarizePackage` con las mismas entradas que hoy usa `toDetail`.
- **Imitar:** `src/server/services/admin/operation.data.ts` (aprox. línea 342), que ya lo calcula en la lista.
- **Depende de:** nada.
- **Aceptación:** `list` y `getById` devuelven las mismas acciones para un mismo registro; tests de servicio existentes en verde.
- **Trampas:** para paquetes hacen falta `fractionableQuantity` y `distinctCartCount`; confirmar que el select de lista trae las asignaciones antes de calcular, y ampliarlo si no. No recalcular diagnósticos.

### S3 — Esquema del tablero
- **Archivos:** `src/schemas/admin/operation-board.schemas.ts` `[NEW]`.
- **Símbolos:** `operationBoardSchema` con:
  - `generatedAt`, `weeklyClosing: { next, previous }`.
  - `stations.payments: { declared: PaymentPending[]; awaiting: PaymentPending[] }`.
  - `stations.weeklyClosing: { paidOrderCount; paidItemCount; openRollOverCount; openRollOverQuantity; lateDeclaredTransfers; suggestedWindow: { from, to }; drafts: OperationPending[] }`.
  - `stations.supplier: SupplierOrderPending[]`, `stations.inTransit: ShipmentPending[]`, `stations.fractionation: PackagePending[]`.
  - `stations.delivery: { ready: PackagePending[]; shipments: ShipmentPending[]; awaitingCollection: PackagePending[] }`.
  - `attention: AttentionPending[]` (unión discriminada por `kind`: `shipment | package | operation | rollOver | diagnostic`).
  - Cada pendiente: datos de lista de su entidad, `nextStep`, `others`, `waitingSince` y `overflow` (cuántos quedaron fuera del tope).
- **Depende de:** S1, S2.
- **Aceptación:** `pnpm typecheck`.

### S4 — Servicio y armador del tablero
- **Archivos:** `src/server/services/admin/operation-board.service.ts` `[NEW]`, `operation-board.assembler.ts` `[NEW]`, `operation-board.assembler.test.ts` `[NEW]`.
- **Símbolos:** `getOperationBoard(database, { now })` (carga) y `assembleOperationBoard(input)` (pura).
- **Cambio:** el servicio trae en paralelo, con filtros de estado, solo registros vivos:
  - Pagos: intentos `provider: "external"`, `status: "pending"`; se separan con `declaredTransferWhere`.
  - Cierre: conteo de demanda paga agregable (`aggregableCartItemWhere`), estadísticas de rollovers abiertos, borradores (`status: "draft"`), `suggestOperationWindow`.
  - Proveedor: órdenes en `pending | requested | confirmed | readyForReceipt`.
  - En viaje: envíos `internalTransfer` en `pending | preparing | readyForDispatch | inTransit`.
  - Fraccionamiento: paquetes `inbound` en `received`.
  - Entrega: paquetes `outbound` en `readyForShipment` sin envío; envíos `endUserDelivery` antes de `received`; paquetes `inTransit` cuyo envío de punto de retiro ya está `received`.
  - Atención: envíos y paquetes `delayed | failed`, operaciones `failed`, rollovers `open` anteriores a `findStaleOpenRollOverThreshold`, y registros ya cargados cuyo `highestDiagnosticSeverity` es `critical`.

  El armador aplica `splitAvailableActions`, descarta de cada estación lo que no tiene `nextStep`, saca de las estaciones lo que cae en atención, ordena por antigüedad y corta en 25 por grupo.
- **Imitar:** `cart-traceability.service.ts` + `cart-traceability.assembler.ts`.
- **Depende de:** S1, S2, S3.
- **Aceptación:** el test del armador cubre: un registro aparece en una sola estación; un envío demorado va a atención y no a su estación; un paquete demorado cuyo envío también lo está aparece una vez (el envío); un rollover abierto reciente no va a atención; el tope deja `overflow` correcto; tablero vacío.
- **Trampas:** no llamar a los listados paginados con escaneo de diagnósticos de 1000 filas; filtrar por estado en la consulta. Sin escrituras ni transacciones serializables.

### S5 — Router
- **Archivos:** `src/server/api/routers/admin/operation-board.router.ts` `[NEW]`, `src/server/api/routers/admin.router.ts`.
- **Símbolos:** `admin.operationBoard.get` (consulta, procedimiento de admin, sin entrada).
- **Imitar:** `src/server/api/routers/admin/cart-traceability.router.ts`.
- **Depende de:** S4.
- **Aceptación:** la consulta responde con el esquema de S3.
- **Trampas:** registrar el router en `admin.router.ts`; es el paso que se olvida.

### S6 — Filtros de estado por URL para "Ver todos"
- **Archivos:** `src/shared/common/admin-crud/search-params.ts`; páginas `page.tsx` y clientes de `supplier-orders`, `shipments`, `packages`, `operations` y `roll-overs`.
- **Símbolos:** `enumFilterParam(value, allowed, fallback)`.
- **Cambio:** cada página lee `?status=` (y `?type=`, `?leg=` donde aplica) como valor inicial del filtro que ya tiene.
- **Depende de:** nada.
- **Aceptación:** `/admin/shipments?status=inTransit&type=internalTransfer` abre la lista ya filtrada.
- **Trampas:** lectura solo inicial, como el resto de los parámetros; un valor inválido cae al valor por defecto sin error.

### U1 — Mapa único de tonos
- **Archivos:** `src/components/ui/tone.ts` `[NEW]`.
- **Símbolos:** `type Tone = "neutral" | "brand" | "success" | "warning" | "info" | "destructive" | "highlight"`; `toneClasses[tone]` con `soft`, `border`, `text` e `icon`.
- **Aceptación:** usa solo tokens ya definidos en `globals.css`.

### U2 — Variantes de alerta
- **Archivos:** `src/components/ui/alert.tsx`.
- **Cambio:** sumar `success`, `warning` e `info` a `alertVariants`, con `toneClasses`.
- **Aceptación:** `default` y `destructive` conservan sus clases byte a byte.

### U3 — Tamaños y punto de estado en badge
- **Archivos:** `src/components/ui/badge.tsx`.
- **Cambio:** variante `size: "sm" | "default"` (por defecto `default`, igual a hoy) y prop `dot` que antepone un punto del color del tono.
- **Aceptación:** un `<Badge>` sin props nuevas rinde idéntico.

### U4 — Superficie
- **Archivos:** `src/components/ui/surface.tsx` `[NEW]`.
- **Símbolos:** `Surface` con `variant: "flat" | "outline" | "raised" | "tinted"`, `tone` y `padding: "none" | "sm" | "md"`; `SurfaceHeader`, `SurfaceTitle`, `SurfaceBody`.
- **Cambio:** radios y sombras de la variante D: `raised` con radio grande y sombra suave para la tarjeta de estación; `outline` con radio medio para la tarjeta de pendiente y para la lista densa. Valores de referencia en el `<style>` de `variante-d.html`. `card.tsx` no se toca.

### U5 — Piezas del registro shadcn
- **Archivos:** `src/components/ui/item.tsx`, `progress.tsx`, `scroll-area.tsx`, `kbd.tsx`, `spinner.tsx`, `radio-group.tsx` (todos `[NEW]`).
- **Cambio:** agregarlas con el CLI de shadcn ya instalado.
- **Aceptación:** `pnpm check` en verde (formato Biome con tabulaciones).
- **Trampas:** el CLI puede querer reescribir dependencias ya presentes (`separator`, `button`); no aceptar sobrescrituras. Revisar el diff de `src/components/ui` antes de seguir.

### U6 — Diálogo adaptable
- **Archivos:** `src/components/ui/responsive-dialog.tsx` `[NEW]`.
- **Símbolos:** `ResponsiveDialog`, `ResponsiveDialogContent`, `…Header`, `…Title`, `…Description`, `…Footer`.
- **Cambio:** con `useIsMobile()` rinde `Sheet side="bottom"` a alto casi completo y con scroll interno; si no, `Dialog`. Misma API en ambos casos.
- **Aceptación:** en 390 px el pie con los botones queda siempre visible.
- **Trampas:** `useIsMobile` es `false` en el primer render del servidor; el contenido solo se monta abierto, así que no hay salto visible, pero no condicionar hooks al valor.

### U7 — Pasos
- **Archivos:** `src/components/ui/stepper.tsx` `[NEW]`.
- **Símbolos:** `Stepper({ steps: { key, label, state: "done" | "current" | "pending" | "skipped", hint? }[], size })`.
- **Cambio:** fila compacta de puntos y conectores; en celular muestra solo el paso actual con "n de m".
- **Trampas:** no modificar `src/features/tracking/tracking-journey-stepper.tsx` (diferido).

### U8 — Reemplazar tintes copiados en el admin
- **Archivos:** `crud-stats-cards.tsx`, `crud-detail.tsx`, `crud-effects-panel.tsx` (en `src/features/admin/crud/_components/`), `src/features/admin/crud/operation/late-transfers-notice.tsx`, `operation-review-dialog.tsx`, `external-attempt-actions.tsx`.
- **Cambio:** usar `toneClasses` o la variante nueva de `Alert` en lugar de las cadenas a mano.
- **Aceptación:** misma apariencia; ninguna clase `yellow-*` cruda en `src/features/admin` ni en `src/app/admin`.

### U9 — Variantes de botón para las familias de acción
- **Archivos:** `src/components/ui/button.tsx`.
- **Cambio:** sumar a `buttonVariants` la variante `remedy` (fondo `highlight`, texto `highlight-foreground`) y dos de contorno, `outline-warning` y `outline-destructive`, con `toneClasses`.
- **Depende de:** U1.
- **Aceptación:** las variantes existentes conservan sus clases byte a byte; ningún botón de la tienda cambia.
- **Trampas:** no reutilizar `destructive` (relleno) para las acciones destructivas del menú: en «Otras acciones» van de contorno, para que el único relleno sea el siguiente paso.

### U10 — Referencia de entidad
- **Archivos:** `src/features/admin/shell/entity-icons.ts` `[NEW]`, `entity-icons.test.ts` `[NEW]`, `src/features/admin/shell/admin-nav.ts`, `src/features/admin/crud/_components/entity-ref.tsx` `[NEW]`.
- **Símbolos:** `type AdminEntity = "payment" | "operation" | "lot" | "supplierOrder" | "package" | "shipment" | "carrierOrder" | "rollOver" | "cart"`; `entityIcon: Record<AdminEntity, LucideIcon>`; `entityLabel: Record<AdminEntity, string>`; `entityDetailHref(entity, id)`; `EntityRef({ entity, code, id?, onOpen?, size })`.
- **Cambio:** `entityIcon` pasa a ser la única fuente de los íconos de entidad; `admin-nav.ts` los toma de ahí en lugar de importarlos de `lucide-react`. `EntityRef` rinde ícono + código en mono, con `title` «Envío ENV-0031»; con `onOpen` es un botón (abre el detalle en la misma pantalla), si no es un `Link` a `entityDetailHref`.
- **Imitar:** la pastilla `.ent` del prototipo (`shared.css`).
- **Aceptación:** el menú lateral se ve idéntico; el test verifica que cada entrada del menú que corresponde a una entidad usa `entityIcon`.
- **Trampas:** un solo color neutro para todas las entidades; no asignar un color por entidad. Los íconos son los que hoy usa `admin-nav.ts` (`TruckIcon`, `PackageIcon`, `ClipboardListIcon`, `RouteIcon`, `RotateCcwIcon`, `BoxesIcon`, `PackageSearchIcon`, `CreditCardIcon`, `ShoppingCartIcon`); los del prototipo son aproximaciones.

### C0 — Invalidación compartida
- **Archivos:** `src/features/admin/crud/_lib/use-fulfillment-invalidation.ts` `[NEW]`.
- **Símbolos:** `useFulfillmentInvalidation()` → función que invalida `shipment`, `package`, `supplierOrder`, `lot`, `operation`, `rollOver`, `payment` y `operationBoard`.
- **Cambio:** reemplaza las funciones `invalidate…Queries` de cada cliente.

### C1 — Comandos de envío
- **Archivos:** `src/features/admin/crud/shipment/shipment-commands.tsx` `[NEW]`, `shipment-create-end-user-dialog.tsx`, `src/app/admin/(operation)/shipments/_components/shipments-client.tsx`.
- **Símbolos:** `useShipmentCommands({ onNewShipment? })` → `{ run(command: ShipmentCommandKey, shipmentId: number), createEndUser(initial?), dialogs: ReactNode }`.
- **Cambio:** mover del cliente al hook las mutaciones, sus opciones de aviso, el estado `{ command, shipmentId }`, la consulta `getById` del destino y el render de los nueve diálogos. `ShipmentCreateEndUserDialog` gana la prop `initial?: { deliveryMode; pickupPointId; packageIds }`. El cliente queda con lista, filtros, detalle y `{commands.dialogs}`.
- **Depende de:** C0.
- **Aceptación:** los ocho comandos y "Nuevo envío al cliente" funcionan igual desde `/admin/shipments`.
- **Trampas:** `retry` y `createEndUser` devuelven **otro** envío; el hook avisa por `onNewShipment(id)` para que la pantalla siga la selección. No perder ese comportamiento.

### C2 — Comandos de paquete
- **Archivos:** `src/features/admin/crud/package/package-commands.tsx` `[NEW]`, `packages-client.tsx`.
- **Símbolos:** `usePackageCommands()` → `{ run(command: PackageCommandKey, packageId), dialogs }`.
- **Depende de:** C0. **Imitar:** C1.
- **Trampas:** `fractionate` y `split` no devuelven un detalle sino ids creados; conservar sus avisos.

### C3 — Comandos de orden de proveedor
- **Archivos:** `src/features/admin/crud/supplier-order/supplier-order-commands.tsx` `[NEW]`, `supplier-orders-client.tsx`.
- **Símbolos:** `useSupplierOrderCommands()` → `{ run(command, supplierOrderId, { lotItemId? }), dialogs }`.
- **Depende de:** C0. **Imitar:** C1.
- **Trampas:** `cancelLine` necesita la línea; `confirm` conserva `isConfirmBlocked` y el reparto LIFO.

### C4 — Comandos de operación
- **Archivos:** `src/features/admin/crud/operation/operation-commands.tsx` `[NEW]`, `operations-client.tsx`.
- **Símbolos:** `useOperationCommands()` → `{ create(), review(operationId), run(command: OperationCommandKey, operationId), dialogs }`.
- **Depende de:** C0. **Imitar:** C1.
- **Trampas:** crear abre la revisión al terminar; un `CONFLICT` de `execute` muestra el aviso y vuelve a consultar sin cerrar; `rerun` devuelve otra operación.

### C5 — Resolver rollover
- **Archivos:** `src/features/admin/crud/operation/roll-over-commands.tsx` `[NEW]`, `roll-overs-client.tsx`, `operation-detail-dialog.tsx`.
- **Símbolos:** `useRollOverCommands()` → `{ resolve(rollOverId), dialogs }`.

### C6 — Pago externo en diálogo
- **Archivos:** mover `src/app/admin/payments/_components/external-attempt-actions.tsx`, `payment.mappers.ts` y `payment.mappers.test.ts` a `src/features/admin/crud/payment/` `[NEW]`; `external-attempt-dialog.tsx` `[NEW]`, `payment-commands.tsx` `[NEW]`; ajustar imports en `payments-admin-client.tsx` y `declared-transfers-table.tsx`.
- **Símbolos:** `usePaymentCommands()` → `{ settle(attemptId), dialogs }`. El diálogo muestra pedido, cliente, monto esperado y comprobante informado, y debajo las secciones "Confirmar acreditación" y "Rechazar" tal como existen.
- **Depende de:** C0.
- **Aceptación:** acreditar y rechazar funcionan igual desde `/admin/payments`.
- **Trampas:** `src/features` no puede importar de `src/app`; por eso se mueven los archivos. La fecha de la transferencia sigue arrancando en el momento en que el cliente informó (ADR 0016).

### C7 — Ícono y familia por comando
- **Archivos:** `src/features/admin/crud/_lib/command-presentation.ts` `[NEW]`; `shipment.mappers.ts`, `package.mappers.ts`, `supplier-order.mappers.ts`, `operation.mappers.ts`; `src/features/admin/crud/_components/crud-available-action.tsx`.
- **Símbolos:** `type CommandFamily = "advance" | "remedy" | "exception" | "destructive" | "neutral"`; `type CommandPresentation = { icon: LucideIcon; family: CommandFamily }`; `familyButtonVariant: Record<CommandFamily, …>`; por entidad, `shipmentActionPresentation: Record<ShipmentCommandKey, CommandPresentation>` y sus equivalentes, al lado del mapa de etiquetas. Para lo que no es un comando de entidad: `paymentActionPresentation` (verificar, acreditar, rechazar), `rollOverActionPresentation` (resolver) y `createActionPresentation` (nueva operación, armar envío).
- **Cambio:** asignación inicial, la de «Lenguaje común» en el `index.html` del prototipo:
  - **avanzar:** verificar, acreditar, nueva operación, ejecutar, solicitar, confirmar, registrar despacho, despachar, recibir, fraccionar, armar envío, entregar, confirmar entrega.
  - **remediar:** recuperar, reintentar, resolver, reejecutar.
  - **excepción:** marcar demorado, marcar fallido.
  - **destructiva:** dar de baja, cancelar orden, cancelar línea, cancelar y eliminar operación, rechazar transferencia.
  - **neutra:** agregar paquetes, dividir, promover a salida.

  `CrudAvailableAction` pasa a mostrar el ícono y la variante de su familia.
- **Depende de:** U9 para las variantes; el mapa se puede escribir antes.
- **Aceptación:** `Record<…CommandKey, …>` hace que un comando nuevo sin presentación no compile; crear usa siempre `PlusIcon`.
- **Trampas:** la familia es presentación, no regla: no usarla para decidir si una acción está disponible ni cuál es el siguiente paso (eso es `nextStepPriority` y `remedyPriority`, S1). Un comando conserva su familia aunque aparezca en «Otras acciones».

### B1 — Mapeadores del tablero
- **Archivos:** `src/features/admin/board/operation-board.mappers.ts` `[NEW]`, `operation-board.mappers.test.ts` `[NEW]`.
- **Cambio:** funciones puras que convierten cada pendiente en una fila (`entity`, `code`, `title`, `facts[]`, `status`, `waitingLabel`, `href` a su pantalla). `splitForCards(rows, cap = 4)` → `{ cards, rest }`. Para Entrega reutiliza `groupOutboundPackages` y devuelve, por grupo, el `initial` para `createEndUser`.
- **Aceptación:** test con un grupo de punto de retiro de 5 paquetes, un domicilio y un "Sin elección"; `splitForCards` con 4, 5 y 0 filas.

### B2 — Piezas del tablero
- **Archivos:** `src/features/admin/board/board-station.tsx`, `board-pending-row.tsx` (ambos `[NEW]`); `src/features/admin/crud/_components/crud-next-step.tsx` `[NEW]`.
- **Símbolos:** `BoardStation({ index, icon, title, description, count, children, viewAllHref, overflow })`; `BoardPendingList({ rows, cap })`; `BoardPendingRow({ row, nextStep, others, onAction, density: "card" | "dense" })`; `NextStepButton({ label, presentation, action })` y `OtherActionsMenu({ actions, onSelect })`.
- **Cambio:**
  - `BoardStation` es una `Surface raised` con ícono, título numerado, descripción y contador.
  - `BoardPendingList` rinde las primeras `cap` filas como tarjetas en grilla (`density="card"`) y, si sobran, un plegable cerrado «Ver n más en lista» con el resto en `density="dense"` (una línea por pendiente).
  - `BoardPendingRow` abre con `EntityRef` y lleva el botón a todo el ancho en tarjeta.
  - `NextStepButton` lleva el ícono del comando y la variante de su familia: primario para avanzar, `remedy` para remediar. `OtherActionsMenu` lista las habilitadas con su ícono y el tono de su familia y, plegadas, las deshabilitadas con su motivo.
  - En celular, tarjetas y filas densas se apilan con el botón a ancho completo.
- **Imitar:** `variante-d.html` y `shared.css` del prototipo para disposición y medidas; `crud-available-action.tsx` para `aria-disabled` + tooltip.
- **Depende de:** U4, U9, U10, C7.
- **Trampas:** las etiquetas de acción salen de los mapas existentes (`shipment.mappers.ts`, `package.mappers.ts`, `supplier-order.mappers.ts`, `operation.mappers.ts`) y el ícono y la familia, de C7; no escribir etiquetas ni íconos en el tablero. El tope de 4 tarjetas es de presentación y no cambia el tope de 25 del servidor (S4).

### B3 — Cuerpo de cada estación
- **Archivos:** en `src/features/admin/board/`: `payments-station.tsx`, `weekly-closing-station.tsx`, `supplier-station.tsx`, `in-transit-station.tsx`, `fractionation-station.tsx`, `delivery-station.tsx`, `attention-block.tsx` (todos `[NEW]`).
- **Cambio:**
  - **Pagos:** "por verificar" con `BoardPendingList` y grupo plegado "Esperando transferencia (n)", siempre en lista densa.
  - **Cierre de la semana:** pedidos pagos sin agrupar, rollovers que se suman, aviso de transferencias tardías (reutiliza `LateTransfersNotice`), y el botón "Nueva operación" o "Revisar y ejecutar" si hay un borrador.
  - **Entrega:** tres subgrupos — "Listos para salir", "Envíos en curso", "Esperando retiro".
  - **Requiere atención:** cada fila con el motivo registrado y su remedio.
- **Aceptación:** una estación sin pendientes muestra una línea "Nada pendiente"; el tablero entero vacío muestra "Todo al día".

### B4 — Raíz del tablero
- **Archivos:** `src/features/admin/board/operation-board.tsx` `[NEW]`.
- **Cambio:** consulta `admin.operationBoard.get` con `refetchInterval: 60_000` y refresco al volver a la pestaña; monta los hooks de C1–C6 y despacha `onAction(pendiente, acción)` al que corresponde; rinde todos los `dialogs`.
- **Depende de:** S5, C1–C6, B1–B3.
- **Aceptación:** tras confirmar un comando, el pendiente cambia de estación sin recargar y el aviso nombra el paso siguiente.
- **Trampas:** no optimismo en caché; el estado real lo da la consulta invalidada.

### B5 — Inicio
- **Archivos:** `src/app/admin/page.tsx`.
- **Cambio:** conservar saludo (más compacto) y `CartTraceabilitySearchCard`; mostrar el próximo cierre semanal; rendir `<OperationBoard />`; quitar la grilla "Accesos rápidos".
- **Aceptación:** `/admin` no importa `adminNavGroups`.

### D1 — Estructura común de detalle
- **Archivos:** `src/features/admin/crud/_components/crud-record-detail.tsx` `[NEW]`; `crud-detail-dialog-shell.tsx` gana la prop `surface: "dialog" | "sheet"`; `crud-form-dialog-shell.tsx` pasa a usar `ResponsiveDialog`.
- **Símbolos:** `RecordDetailHeader({ entity, code, badges, summary })`, `RecordProgress`, `RecordNextStep({ nextStep, afterLabel })`, `RecordOtherActions`, `RecordRelated({ groups })`.
- **Cambio:** con `surface="sheet"` el detalle es un `Sheet side="right"` de unos 520 px en escritorio y `side="bottom"` a alto completo en celular; el valor por defecto sigue siendo `dialog` (con `ResponsiveDialog`). La cabecera muestra el ícono de la entidad junto al código. `RecordOtherActions` usa el ícono y la variante de familia de C7; `RecordRelated` rinde cada relacionado como `EntityRef`. Los diálogos de comando se abren encima de la hoja.
- **Depende de:** U6, U10, C7.
- **Trampas:** los dos shells los usan también los formularios y detalles de catálogo, que siguen en diálogo: por eso `sheet` es opcional. Revisar uno de cada tipo después del cambio.

### D2 — Progreso por entidad
- **Archivos:** `src/features/admin/crud/<entidad>/<entidad>.progress.ts` `[NEW]` y su test, para `supplier-order`, `shipment`, `package` y `operation`.
- **Cambio:** función pura estado → pasos del `Stepper`. Los estados fuera del camino (`cancelled`, `failed`, `delayed`) se muestran como resultado, no como paso.
- **Aceptación:** el test recorre todos los valores del enum de estado, de modo que un estado nuevo sin paso asignado lo rompe.

### D3 — Aplicar la estructura
- **Archivos:** `shipment-detail-dialog.tsx`, `package-detail-dialog.tsx`, `supplier-order-detail-dialog.tsx`, `operation-detail-dialog.tsx`, `lot-detail-dialog.tsx`.
- **Cambio:** los cinco pasan a `surface="sheet"` con cabecera + progreso + "Siguiente paso" + "Otras acciones" + "Relacionados" + pestañas de datos. Se elimina el pie con todos los botones en fila y las copias locales de `ActionButton`. Cambia el contenido por entidad (pasos del progreso, pestañas, relacionados), no la estructura. El detalle de rollover no se toca.
- **Trampas:** en Lotes el siguiente paso es un enlace a la orden de proveedor (`/admin/supplier-orders?detailId=`); hoy el botón no hace nada.

### D4 — Relacionados con enlace
- **Archivos:** los cinco diálogos de D3 y `src/app/admin/payments/_components/payments-admin-client.tsx`.
- **Cambio:** todo registro relacionado que hoy es texto pasa a `EntityRef` con enlace `?detailId=`: lote → orden de proveedor; orden → lotes y operación; paquete → envío y lote; envío → paquetes y orden de transporte; intento de pago → carrito.

### D5 — Siguiente paso en las listas
- **Archivos:** `operation-table.tsx`, `supplier-order-table.tsx`, `shipment-table.tsx`, `package-table.tsx` y sus clientes.
- **Cambio:** columna final con `NextStepButton` (tamaño chico) que llama al hook de comandos de la pantalla. La celda de código de las cuatro tablas, y la de `lot-table.tsx`, pasa a `EntityRef`.
- **Depende de:** S2, C1–C4, C7, U10.

### D6 — Pagos
- **Archivos:** `declared-transfers-table.tsx`, `payments-admin-client.tsx`.
- **Cambio:** cada fila de "Transferencias por verificar" tiene su botón "Verificar", que abre el diálogo de C6; deja de hacer falta el panel debajo de la tabla. El intento de pago no lleva la estructura de D1: su diálogo tiene dos salidas (acreditar o rechazar), sin progreso ni siguiente paso único.

### D7 — Detalle desde el tablero
- **Archivos:** `src/features/admin/board/operation-board.tsx`; los diálogos de D3 aceptan `id` y consultan su propio detalle.
- **Cambio:** clic en el `EntityRef` de un pendiente (`onOpen`) abre su detalle en la hoja lateral, sobre el tablero. Un `EntityRef` dentro de esa hoja reemplaza su contenido por el del otro registro; no apila hojas.

### X1 — Glosario de la app
- **Archivos:** `src/features/admin/glossary/data/crosscutting.ts`, `src/features/admin/glossary/data/operation.ts`.
- **Cambio:** entradas "Tablero de operación", "Estación", "Pendiente", "Siguiente paso", "Requiere atención" y "Familia de acción", con el texto de `CONTEXT.md`; en la entrada de operación, "Consolidar el lote" como alias evitado de ejecutar.
- **Aceptación:** `glossary.data.test.ts` en verde.

### X2 — Referencias
- **Archivos:** `docs/fulfillment-reference.md` (§11 y §12), `docs/README.md` si cambia el índice.
- **Cambio:** un párrafo sobre el módulo de siguiente paso y la fila `admin.operationBoard` en el índice de comandos.

### X3 — Casos de QA
- **Archivos:** `docs/qa/qa-ciclo-de-vida.md`.
- **Cambio:** sección nueva con el recorrido completo desde el tablero y los casos de celular; después `pnpm qa:seed`.
- **Trampas:** numerar a continuación de los existentes; `qa:seed` no pisa el estado ya cargado.

## 9. Aspectos transversales

- **Datos, esquema y migraciones:** nada. Cero cambios en `prisma/schema.prisma`.
- **Configuración y flags:** nada. El tablero reemplaza el Inicio de una vez; las pantallas dedicadas siguen como respaldo.
- **Seguridad y permisos:** `admin.operationBoard.get` usa el mismo procedimiento de admin que el resto. Las acciones siguen pasando por sus mutaciones y sus guards; el tablero no agrega ninguna vía de escritura.
- **Observabilidad:** sin cambios. Cada comando ya deja su entrada de auditoría.

## 10. Trampas globales

- **El tablero no decide.** Si aparece un `if (status === …)` en un componente del tablero para mostrar u ocultar un botón, está mal: eso va en el armador o en las matrices.
- **Registrar el router** en `admin.router.ts` y sumar `operationBoard` a la invalidación compartida.
- **Un solo juego de etiquetas.** Las de acción viven en los `*.mappers.ts` de cada entidad, con su ícono y su familia al lado (C7).
- **Un solo mapa de íconos de entidad** (`entity-icons.ts`), que también alimenta el menú lateral. Ningún componente importa de `lucide-react` el ícono de una entidad.
- **El color no identifica entidades.** Queda para el estado (badges) y para la familia de la acción.
- **Un solo relleno por registro:** el siguiente paso. El resto de las acciones va de contorno.
- **Comandos que devuelven otro registro:** `operation.rerun`, `shipment.retry`, `shipment.createEndUser`.
- **`src/features` no importa de `src/app`.**
- **`src/components/ui` es compartida con la tienda:** solo agregar.
- **Biome** formatea con tabulaciones; correr `pnpm check:write` sobre lo que genere el CLI de shadcn.
- **Rioplatense en la UI** ("Verificá", "Elegí"), como el resto del admin.

## 11. Pruebas y validación

- **Tests nuevos:**
  - `fulfillment-next-step.test.ts`: claves válidas y siguiente paso por estado.
  - `operation-board.assembler.test.ts`: pertenencia a estación, atención, topes, vacío.
  - `operation-board.mappers.test.ts`: filas y grupos de entrega.
  - `<entidad>.progress.test.ts`: cobertura de todos los estados.
  - `entity-icons.test.ts`: el menú lateral toma sus íconos de entidad del mapa único.
- **Comandos:** `pnpm test`, `pnpm check`, `pnpm typecheck`, `pnpm build`.
- **Pasada manual (con `pnpm db:seed:test`):**
  1. Recorrido completo de una compra desde `/admin`, en 1440 px.
  2. El mismo recorrido desde verificar transferencia hasta confirmar entrega, en 390 px.
  3. Regresión de pantallas dedicadas: un comando por entidad desde su pantalla (despachar un envío, fraccionar un paquete, confirmar una orden con corte, ejecutar una operación, resolver un rollover, rechazar una transferencia).
  4. Enlaces profundos: `?detailId=` en las cinco pantallas y `?reviewId=` en operaciones.
  5. Tienda: home, catálogo, carrito y mis pedidos sin diferencias visibles.
  6. Una estación con más de 4 pendientes: 4 tarjetas y el resto en la lista plegada, con los mismos botones.
  7. Un mismo comando (por ejemplo «Marcar demorado») se ve con el mismo ícono y color en el tablero, la lista y el detalle.
- **Criterio de éxito:** todo lo anterior en verde y el recorrido 1 sin ningún cambio de URL.

## 12. Despliegue y vuelta atrás

- Sin migraciones ni configuración: se despliega como cualquier cambio de UI.
- Orden sugerido de entregas: fases 1 y 3 juntas (sin cambio visible), después 2 + 4, después 5, después 6.
- **Vuelta atrás:** revertir el commit de la fase 4 devuelve el Inicio anterior; las fases 1 a 3 pueden quedar, no cambian comportamiento. Las pantallas dedicadas siguen operativas en todo momento.

## 13. Documentación

- `docs/fulfillment-reference.md` y `docs/qa/qa-ciclo-de-vida.md` (X2, X3).
- **CONTEXT.md:** agregados en esta sesión — **Operation execution** (evita "consolidar el lote"), **Operation board**, **Station**, **Pending item**, **Next step**, **Attention block**; el 2026-12-11 se sumó **Action family**.
- **ADRs:** ninguno.

## 14. Riesgos

| Riesgo | Por qué importa | Probabilidad | Impacto | Mitigación |
| --- | --- | --- | --- | --- |
| La extracción de comandos rompe una pantalla dedicada | Son las pantallas con las que hoy se opera | Media | Alto | Fase 3 sin cambio visible, una entidad por commit, lista de regresión de §11 |
| El tablero y el detalle muestran acciones distintas para un mismo registro | Rompe la confianza en el tablero | Baja | Alto | Una sola función por entidad; S2 hace que lista y detalle salgan del mismo cálculo |
| Un registro válido no aparece en ninguna estación | El admin cree que no hay nada para hacer | Media | Alto | Regla única (tiene siguiente paso habilitado) con test; "Ver todos" siempre lleva a la lista completa |
| El CLI de shadcn sobrescribe un componente existente | Cambia la tienda sin querer | Baja | Medio | Revisar el diff de `src/components/ui` antes de seguir (U5) |
| Los diálogos grandes (recibir, fraccionar, revisar operación) no entran bien en celular | Es uno de los objetivos | Media | Medio | Prototipar "Recibir" en la fase 0; `ResponsiveDialog` con scroll interno y pie fijo |
| La consulta del tablero se vuelve lenta al crecer | Refresca cada minuto | Baja | Medio | Filtros por estado, tope de 25, sin escaneo de diagnósticos |

## 15. Preguntas abiertas

- **Bloqueantes:** ninguna. La variante del prototipo quedó resuelta el 2026-12-11: D, en `docs/prototypes/admin-tablero/variante-d.html`.
- **No bloqueantes (seguir con el valor por defecto):**
  - Tope por grupo: 25.
  - Intervalo de refresco: 60 segundos.
  - Tarjetas por grupo antes de pasar a lista: 4; la lista arranca plegada.
  - Familias de acción y asignación de cada comando: las de C7.
  - Alcance de íconos de entidad y familias: tablero, las seis pantallas del flujo y el menú lateral. Las demás pantallas los reciben solo por los componentes compartidos.
  - Etiqueta del botón de grupo en Entrega: «Armar envío».
  - Grupo «Sin elección» de Entrega: muestra el motivo en lugar de un botón.
  - Una orden de proveedor `pending` cuya operación no está completada no aparece en el tablero; la operación fallida sí, en atención.
- **Mejoras opcionales:** contador de atención en "Inicio" del menú lateral; atajo de teclado para el siguiente paso del primer pendiente.

## 16. Definición de terminado

- [x] `docs/prototypes/admin-tablero/` existe y la variante elegida está anotada en §15.
- [x] `/admin` muestra las seis estaciones y "Requiere atención" con datos reales.
- [ ] Una compra completa se recorre desde `/admin` sin que cambie la URL. _(Implementado; sin recorrido manual en navegador.)_
- [ ] El mismo recorrido funciona en 390 px. _(Sin verificar en navegador.)_
- [x] Los detalles de envío, paquete, orden de proveedor, operación y lote se abren en hoja lateral y muestran un único siguiente paso y relacionados con enlace.
- [x] Un grupo con más de 4 pendientes muestra 4 tarjetas y el resto en la lista plegada.
- [ ] Ningún componente fuera de `entity-icons.ts` importa de `lucide-react` el ícono de una entidad; el menú lateral se ve igual que antes. _(Menú: sí. Quedan íconos de camión/cajas en las tarjetas de estadísticas de Envíos y en el chip de tipo de envío, previos al cambio; ver §18.)_
- [x] Todo botón de comando del tablero, las listas y el detalle toma ícono y variante de C7.
- [x] Las listas de operación, orden de proveedor, envío y paquete tienen la columna de siguiente paso.
- [x] `git diff main -- src/components/ui` no modifica clases de variantes existentes.
- [x] `git diff main -- prisma/` vacío.
- [x] `pnpm test`, `pnpm check`, `pnpm typecheck` y `pnpm build` en verde.
- [x] Glosario de la app, referencia de fulfillment y casos de QA actualizados.

## 17. Instrucciones para el agente ejecutor

- Usar este plan como fuente principal. Leer antes: `CONTEXT.md`, `docs/fulfillment-reference.md` (§3 a §7 y §11), `src/shared/common/fulfillment-transitions.ts` y un cliente completo (`shipments-client.tsx`).
- Respetar lo decidido en §2. No cambiar lo listado en "No entra" ni en "No debe cambiar" de §3.
- Verificar antes de modificar: el select de lista de paquetes (S2), que los diálogos solo dependen de props (fase 3), y qué ofrece el registro shadcn (U5).
- Ejecutar las fases en el orden de §5 y respetar las dependencias entre tareas.
- Implementar al nivel indicado; no rediseñar la arquitectura. La referencia visual es `docs/prototypes/admin-tablero/variante-d.html`. Para lo no bloqueante, seguir con el valor por defecto y anotar el supuesto.
- Registrar los desvíos de ejecución en una sección §18 al final de este archivo, como en `docs/plans/admin-content-ui-redesign.md`.

## 18. Registro de ejecución

### Fase 0 — T0.1 (2026-12-11)

- **Estado:** entregada. La validación de la fase (elección de variante por Flavio, §15) sigue abierta.
- **Archivos:** `docs/prototypes/admin-tablero/index.html`, `shared.css`, `shared.js`, `variante-a.html`, `variante-b.html`, `variante-c.html`.
- **Aceptación:**
  - Se abren sin servidor (`file://`): verificado con Chromium sin errores de consola ni de página.
  - 1440 px y 390 px: capturas revisadas del tablero y del detalle en las tres variantes, y de «Recibir» en 390 px; sin desborde horizontal.
  - Solo colores de tokens: `:root` copiado de `globals.css`; el resto son `color-mix` sobre esos tokens. Sin hex ni `rgb()`.
  - Recorrido automatizado en las tres: abrir «Recibir», bajar una cantidad (el botón se bloquea hasta cargar el motivo), confirmar; ENV-0031 sale de «En viaje» y sus 4 paquetes aparecen en «Fraccionamiento».
- **Mini review:** `q-review-code` pasa sin bloqueantes. `q-review-comments` pasa con hallazgos ya aplicados (se quitaron separadores de sección de `shared.js`; se corrigió el comentario sobre el origen de las etiquetas).
- **Desvíos y agregados:**
  - Además de lo pedido, cada variante tiene un selector de ancho (marco de 390 px con container queries), un estado «Todo al día» y el comando «Recibir ENV-0031» funcional, para ver cómo el pendiente cambia de estación.
  - Las variantes también difieren en la superficie del detalle: diálogo centrado (A), diálogo de dos columnas (B) y hoja lateral (C).
  - Tipografía Geist desde Google Fonts: sin conexión cae a la fuente del sistema.
  - Los textos de «Qué va a pasar» siguen el catálogo de `shipment.effects.ts`, pero las notas de demanda y de deshacer son de ejemplo.
- **Decisiones que el prototipo deja a la vista (sin resolver):**
  - Etiqueta del botón de grupo en Entrega: el prototipo usa «Armar envío»; la acción hoy se llama «Nuevo envío al cliente».
  - Grupo «Sin elección» de Entrega: el prototipo muestra el motivo en lugar de un botón.
  - El prototipo escribe «En tránsito»; `shipmentStatusLabelMap` hoy dice «En transito».

### Fase 0 — iteración 2 (2026-12-11)

- **Pedido de Flavio:** tablero de B; cuando son muchos, una tabla como la de A plegable debajo; detalle de C; identificar las entidades con un ícono único en todo el sitio; estandarizar los botones de acción con color e iconografía.
- **Hecho en el prototipo:**
  - `variante-d.html` `[NEW]`: la combinación elegida. A, B y C quedan como referencia.
  - `shared.js` y `shared.css`: referencia de entidad (ícono + código, enlace), catálogo de comandos con ícono y familia, menú lateral con los mismos íconos, estado de datos «Muchos».
  - `index.html`: sección de la variante elegida y tablas de «Lenguaje común».
- **Verificación:** recorrido automatizado de «Recibir» en A, B, C y D sin errores ni desborde horizontal; capturas de D a 1440 px y 390 px con «Muchos».
- **Interpretaciones a confirmar:**
  - Tope de **4** tarjetas por grupo; el resto va a la lista plegada, cerrada por defecto. La alternativa es pasar el grupo entero a lista cuando supera el tope.
  - Entidades con un solo color neutro: las distingue el ícono. El color queda para estado y acciones.
  - Familias de acción: avanzar (relleno azul), remediar (relleno naranja), excepción (contorno ámbar), destructiva (contorno rojo), neutra (contorno gris).
  - Los íconos del prototipo son aproximaciones dibujadas a mano de los de lucide que usa `admin-nav.ts`.

### Decisiones incorporadas al plan (2026-12-11)

- Flavio confirmó que la hoja lateral y la estructura del detalle valen para los registros de todas las estaciones, y pidió incorporar las decisiones de la iteración 2 sin validar más en el prototipo.
- Cambios en este documento: §1, §2, §3, §10, §11, §15 y §16; tareas nuevas U9, U10 y C7; tareas ajustadas U4, B1, B2, B3, D1, D3, D4, D5, D6, D7 y X1.
- Las interpretaciones de la iteración 2 (tope de 4, familias, alcance) entran como valores por defecto no bloqueantes de §15.
- `CONTEXT.md`: se agregó **Action family**.

### Fases 1 a 6 (2026-12-11)

- **Estado:** implementadas. Commits en `admin-tablero-de-operacion`: `6a720f9` (fase 1), `e9891ca` (fase 3), `6ccea9e` (fase 2 + C7 + U8), `eae1a1d` (fase 4), `dc39767` y `bf4f44f` (fases 5 y 6), más el commit de cierre con los hallazgos del mini review.
- **Resumen del cambio:**
  - Servidor: `fulfillment-next-step.ts` (prioridades y `splitAvailableActions`), `availableActions` en los ítems de lista de envío, paquete y orden de proveedor, `admin.operationBoard.get` (servicio con una lectura acotada por grupo + armador puro, tope de 25), filtros `?status=`/`?type=`/`?leg=` por URL.
  - Comandos: un hook `use<Entidad>Commands` por entidad (envío, paquete, orden de proveedor, operación, rollover, pago) con invalidación compartida; las cinco pantallas los consumen.
  - UI base: `tone.ts`, variantes nuevas de alerta, badge y botón, `Surface`, `ResponsiveDialog`, `Stepper`, piezas shadcn, íconos de entidad y `EntityRef`, presentación por comando (ícono + familia).
  - Tablero en `/admin` con seis estaciones, «Requiere atención», «Nada pendiente» / «Todo al día», «Ver todos» filtrado y detalle en hoja lateral (D7).
  - Detalle común en hoja lateral para envío, paquete, orden de proveedor, operación y lote: progreso, siguiente paso, otras acciones, relacionados. Columna «Siguiente paso» y código como `EntityRef` en las listas. Los diálogos de formulario pasan a `ResponsiveDialog`.
  - Glosario (6 conceptos + «Ejecución de la operación» con «Consolidar el lote» como alias evitado), `docs/fulfillment-reference.md` §11/§12, sección M de `docs/qa/qa-ciclo-de-vida.md` (casos 146–152) y su transcripción en `scripts/qa-tickets.data.ts`.
- **Aceptación cubierta por tests:** `fulfillment-next-step.test.ts`, `operation-board.assembler.test.ts` (estación única, demorado a atención, paquete+envío una vez, rollover reciente fuera, overflow, tablero vacío), `operation-board.mappers.test.ts` (grupo de retiro de 5, domicilio, «Sin elección», grupo cortado por el tope, `splitForCards` con 4/5/0), `record-progress.test.ts` y un `*.progress.test.ts` por entidad que recorre todo el enum de estado, `search-params.test.ts`, `entity-icons.test.ts`, `glossary.data.test.ts`, `qa-tickets.data.test.ts`.
- **Evidencia:** `pnpm test` 215 archivos / 2828 tests en verde; `pnpm check`, `pnpm typecheck` y `pnpm build` en verde; `git diff 9a2742d..HEAD -- prisma` vacío; ningún `yellow-*` en el admin; las variantes existentes de `button`, `badge` y `alert` conservan sus clases. `getOperationBoard` se corrió contra la base de desarrollo sin errores.
- **Mini review:**
  - `q-review-code`, eje estándares: pasa con hallazgos, sin bloqueantes. Aplicados: un error de refresco ya no desmonta el tablero ni sus diálogos; la hoja sigue a la operación reejecutada y se cierra al borrarla; una lectura acotada por grupo para paquetes y envíos; lectura propia, de la más antigua, para las transferencias sin informar; «Armar envío» no se ofrece en un grupo cortado por el tope. No aplicados (riesgo residual): ningún botón muestra el estado `loading` de los hooks mientras carga el detalle; la hoja se vacía durante su animación de cierre; `ResponsiveDialog` remonta su contenido si cruza los 768 px estando abierto.
  - `q-review-code`, eje especificación: pasa con hallazgos, sin bloqueantes. Aplicados: el código de cada lista abre el detalle; «Resolver» y «Verificar/Acreditar» toman etiqueta, ícono y familia de C7; «Todo al día» cuenta las transferencias esperadas; vuelven «Ver lotes» y «Ver órdenes» filtrados por operación en su detalle.
  - `q-review-comments`: pasa con hallazgos, aplicados (se quitaron menciones al tablero en docstrings de los loaders, un comentario de historia en `operation-commands.tsx` y dos que repetían la firma).
- **Desvíos:**
  - Base: la rama sale de `qa-2026-12-wp6-primera-etapa` (que contiene WP5), no de `main`, porque los WP siguen apilados sin mergear.
  - `overflow` se modela por grupo (`{ items, overflow }`), no por pendiente.
  - Un registro con diagnóstico crítico queda en su estación y suma una fila de aviso en atención (el plan decía sacarlo de la estación): así no pierde su siguiente paso normal.
  - Las razones de demora/falla se leen del registro de auditoría.
  - Firmas de hooks: `settle(attempt)` y `resolve(id, rollOver?)` reciben el objeto; todos exponen `loading`; `useOperationCommands` acepta callbacks de seguimiento.
  - D1: no existe `RecordDetailHeader`; la cabecera con ícono de entidad vive en `CrudDetailDialogShell` (`entity`). `RecordNextStep` no tiene `afterLabel` («Después: …»).
  - D7: los diálogos no reciben `id`; `BoardRecordSheet` consulta el detalle y se los pasa.
  - Lote con `lot.progress.ts` (su escalera es lineal); el detalle de lote deja de listar las acciones deshabilitadas de su orden.
  - Siguiente paso fuera del tablero: `splitRecordActions` elige el remedio cuando el estado del registro está fuera del camino.
  - El borrador muestra «Ejecutar» (etiqueta del mapa), que abre la revisión, en lugar de «Revisar y ejecutar».
  - «Nueva operación» se ofrece solo con ítems pagos sin agrupar; con solo rollovers abiertos se crea desde Operaciones.
  - Pagos: `userOrder.cart` (id y código) se suma al esquema de intento para enlazar el carrito; el rollover suma `operation.createdAt`.
  - shadcn CLI: escribió `import { cn } from "cn"` e instaló el paquete `cn`; se revirtió, se corrigieron imports y `item.tsx` se escribió a mano. `remedy` repite las clases de `highlight`.
  - Casos de QA 146–152: los números 116–145 ya existían en `qa_ticket` creados desde el admin.
- **Bloqueantes:** ninguno.
- **Pendiente / seguimiento:**
  - Recorrido manual de §5 (fase 4 y 5) en 1440 px y 390 px; no se ejecutó.
  - `pnpm qa:seed` no se corrió (escribe en la base); correrlo para cargar los casos 146–152.
  - `pnpm fulfillment:e2e` y `pnpm db:seed-verify` no se corrieron en esta pasada.
  - Mejoras: indicador de carga en el siguiente paso, cierre suave de la hoja, «Ver todos» de atención y de los paquetes de Entrega, íconos de entidad restantes en Envíos.

