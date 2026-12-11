# Plan de implementación: recorrido de compra (QA #130–#144)

> **Para:** un agente de código que ejecuta paquete por paquete (o un orquestador que lanza un sub-agente por paquete).
> **Base:** `main` en `1ba8110` (2026-12-11). **Creado:** 2026-12-11, feature grill con Flavio.
> **Fuente:** los tickets #130–#144 del tablero de QA (`/admin/qa-tickets`), cargados el 05/12 a partir del recorrido completo de una compra (pedido #226), más #126 y #127.
> **Idioma:** los textos al cliente van en castellano rioplatense ("vos"). Desde este plan, lo que el cliente arma es **"carrito"** y lo confirmado es **"pedido"** (ver WP0).

## 1. Objetivo y resultado

- **Hecho significa:**
  1. **WP0–WP6 están mergeados en `main`**, con estos resultados:
     - Una persona puede agregar productos desde la tarjeta sin que se abra ningún panel y guardar favoritos.
     - Paga por transferencia con el 10 % aplicado, ve "Pedido #226" con la referencia COCO-226 y sigue su pedido en 8 etapas.
     - El admin verifica transferencias desde una vista propia, con la fecha del banco.
     - Los términos salen de un único texto publicado desde el panel.
     - La compra puede limitarse a las personas habilitadas de la primera etapa.
  2. **Cada ticket implementado queda en Re-test**, con una nota que dice qué mirar.
  3. **#126 queda en la papelera** con la nota "Superado por #137".
- **Por qué:** el recorrido de QA del 05/12 mostró que un pedido pagado por transferencia no se puede verificar con comodidad, que el 10 % no se aplicaba y que los términos todavía muestran el texto de prueba. Además, comprar varios productos obliga a abrir y cerrar un panel por cada uno.
- **Para:** un agente de código, con Flavio como revisor de cada PR.
- **Documento de diseño de origen:** no hay. ADRs vigentes que este plan respeta:
  - 0009: textos legales en base. Se implementa ahora, con la enmienda del 2026-12-11.
  - 0010: los pagos externos los liquida un admin.
  - 0011: la entrega se elige al confirmar. **Sigue vigente**, porque #105 sigue fuera.
  - 0012: el tutorial corre en escenas simuladas.
  - 0013: el descuento por transferencia es un atributo del intento.
  - 0015: el carrito se congela al confirmar.
  - 0016: la fecha de la transferencia es la fecha de pago. Es nuevo, de esta sesión.

## 2. Alineación alcanzada

| Tema | Decisión | Fuente |
| --- | --- | --- |
| Alcance de la sesión | WP0–WP6. Los textos de #130–#132 (WP7) esperan el documento "CoCo · Recorrido de compra: textos y tickets", que no está accesible. | Flavio |
| Vocabulario (#132) | **Cambio global ahora, antes de WP2**: "Tu carrito", "Agregar al carrito", "Ver carrito"; "pedido" solo para lo confirmado ("Pedido #226", "Mis pedidos"). Se deja de usar "sumar". **Revierte** `docs/plans/customer-vocabulary-pedido.md` (09/10). | Flavio |
| Rechazo de una transferencia (#142) | Falla **solo ese intento**. El pedido sigue esperando el pago con su número y su referencia. El cliente ve el motivo y elige informar otra transferencia (intento nuevo) o pagar con Mercado Pago. | Flavio |
| Plazo para transferir (#141) | El próximo cierre es una **meta, no un vencimiento**. La transferencia nunca vence por tiempo; pasado el cierre, el texto apunta al cierre siguiente. El comprobante se puede informar siempre. Se quita "Vencimiento en horas". | Flavio |
| Qué hora cuenta para el cierre (#127, #142) | **La fecha y hora de la transferencia según el banco**, que el admin carga al confirmar (precargada con la hora en que informó el cliente). Se guarda como `completedAt` del intento (ADR 0016). | Flavio |
| Transferencias verificadas tarde | "Nueva operación" propone "Hasta" = último cierre y "Desde" = el pago más antiguo todavía sin agrupar. Avisa si hay transferencias informadas antes del cierre sin verificar. | Default aceptado |
| Número de pedido (#139) | "Pedido #226" = `UserOrder.id`. La referencia de la transferencia es `COCO-226`. `ORD-…` queda solo en el panel. Se quita "Número de operación" para el cliente. | Default aceptado |
| 10 % (#138) | Lo carga Flavio en Pagos → Pago externo (superadmin). La pantalla "Falta el pago" muestra el monto **congelado** del intento abierto, no un recálculo. | Default aceptado |
| Motivos de rechazo | "El monto no coincide", "No encontramos la transferencia", "Otro" (texto obligatorio). El cliente lo ve en Mis pedidos y en el correo. | Default aceptado |
| Tarjeta (#135, #136) | **Corazón sobre la foto, arriba a la derecha.** Botón redondo de carrito abajo a la derecha, junto al precio. Un toque agrega el mínimo y el botón pasa a − cantidad +. El panel lateral **no se abre** al agregar. | Flavio |
| Ficha, similares, combos | Ficha: botón "Agregar al carrito" → selector; la ficha queda abierta. Similares: carrito + selector + corazón. Combos: "Agregar al carrito". El aviso "Agregado al carrito" sale solo en la primera alta. | Default aceptado |
| Favoritos (#136) | Se guardan en la cuenta. Pantalla "Mis favoritos" en `/favorites`. Sin sesión, el corazón lleva a ingresar y el favorito se guarda al volver. Los no disponibles se ven atenuados con "Esta semana no está". | Default aceptado |
| Marca (#144) | Línea propia arriba del nombre en tarjeta, ficha, carrito y Mis pedidos, no en correos. Las marcas y los nombres los carga Flavio en el panel. | Default aceptado |
| Etapas (#140) | 8 etapas con el mapeo del §8 (WP3). El detalle de "Listo para entregar" depende de la entrega elegida al confirmar (ADR 0011). | Flavio |
| Ficha de carrito (#143) | Arriba el pedido vigente, su pago (con comprobante o "Sin informar") y la entrega. Ítems con nombre. Facturación legible. Cancelados plegados al final, JSON plegado. | Default aceptado |
| Términos (#137, #126) | Se implementa ADR 0009. La versión 1 es el texto de #126 **ajustado al flujo actual** (Anexo A), con marcadores `{cierre}`, `{plazo_entrega}` y `{descuento_transferencia}`. El pedido guarda el texto ya resuelto y la versión. | Flavio |
| Habilitar la compra (#134) | Se habilita **por correo** el anotado; quien entra con Google con ese correo puede confirmar. Interruptor "Etapa de prueba" en el panel. Los admins siempre pueden comprar. | Flavio |
| Aviso a los elegidos (#134) | Manual por ahora: "Escribir por WhatsApp" y "Copiar correo" en cada fila. El correo automático queda diferido: `CustomerEmailDelivery.orderId` es obligatorio. | Default aceptado |

## 3. Alcance

- **Entra:**
  - WP0 Vocabulario (#132, solo la parte de "carrito/pedido/sumar").
  - WP1 Transferencia (#138, #139, #141, #142, y #127 por las decisiones de arriba).
  - WP4 Ficha de carrito (#143).
  - WP2 Compra ágil (#135, #136, #144).
  - WP3 Etapas (#140).
  - WP5 Términos y cierre (#137, #126, #133).
  - WP6 Primera etapa (#134).
  - Actualizar el tablero de QA al cerrar cada paquete.
- **No entra (el ejecutor NO lo hace):**
  - Reescribir los textos de Inicio, Cómo funciona, catálogo, carrito y "Sé proveedor" según el documento (#130, #131, #132 completo). Eso es WP7.
  - #105 (elegir la entrega cuando está listo) y #128 (una semana para retirar). ADR 0011 no cambia.
  - Un botón de arrepentimiento.
  - Correo automático al habilitar a una persona.
  - #116 (contador con segundos) y #129 (aviso por tipo de producto).
  - Generar la imagen del aceite.
  - Cambiar a mano datos de producción: los hace Flavio (§12).
  - Push o deploy sin el OK de Flavio.
- **Diferido:**
  - WP7 Textos (#130–#132 + #121), cuando llegue el documento.
  - Correo automático de la primera etapa, que requiere generalizar `CustomerEmailDelivery`.
  - Botón de arrepentimiento.
- **No hay que romper:**
  - La idempotencia de `confirmAndPay` y la regla de un pedido vivo por carrito (`findLiveOrderByCartId`).
  - El descuento congelado en el intento (ADR 0013) y el rechazo de un intento nuevo si cambió el monto (ADR 0015).
  - Que una transferencia informada no se puede abandonar (`isCancellablePaymentAttempt`).
  - La reconciliación de Mercado Pago (ADR 0001).
  - Las claves de eventos ya publicadas en el outbox (`packagedKey`, debe quedar idéntica byte a byte).
  - El tutorial (ADR 0012), que sigue funcionando y sin mentir.
  - `qa:seed`, que nunca toca `status`, `notes`, `assigneeId` ni `evidence`.
  - El test de deriva del glosario (`glossary.data.test.ts`).

## 4. Contexto actual del sistema

- **Pago externo**
  - Configuración en `PaymentProviderConfig.settings` (fila `external`): `accountHolder`, `bankName`, `cbu`, `alias`, `taxId`, `instructions`, `expiresInHours`, `transferDiscountPercent`.
  - Hoy, en la base que apunta `.env`, hay datos de prueba, `instructions = "pagaaaaaaaaaa larga lo dolarreeee"`, `expiresInHours = 72` y **sin** `transferDiscountPercent`. Por eso el pedido #226 (intento #249) dio $ 47.300.
  - Lectura: `src/server/services/payments/external/external-payment-config.service.ts`. Formulario: `src/app/admin/payments/_components/payments-admin-client.tsx:688-892` (`ExternalConfigEditor`). Esquema: `src/schemas/admin/payment.schemas.ts:247-259`.
- **Checkout**
  - El vencimiento del intento se arma en `src/server/services/checkout/checkout.service.ts:1148-1152`.
  - Informar el comprobante es `declareExternalReceipt` (`checkout.service.ts:1275-1306`), que rechaza si venció.
  - El intento "gastado" se decide en `src/server/services/checkout/payment-attempt.decision.ts:17-30`.
  - Cliente: `src/features/checkout/external-payment-details.tsx` (datos y referencia), `src/app/(storefront)/my-orders/[orderId]/_components/external-payment-panel.tsx` ("¿Ya transferiste?"), `src/app/(storefront)/my-orders/_components/order-headline.ts`.
- **Liquidación en el panel**
  - `settleExternalAttempt` y `rejectExternalAttempt` (`src/server/services/admin/payment.service.ts:182-273`) usan `settleExternalTransaction` y `rejectExternalTransaction` (`src/server/services/checkout/checkout.data.ts:655-690`).
  - Hoy el rechazo pasa el pedido a `failed` (`payment.service.ts:251-258`).
  - El comprobante solo aparece en el detalle del intento (`payments-admin-client.tsx:259-270`). No está en la lista (`src/server/services/payments/payment.data.ts:32-64`) ni en la búsqueda (`:148-165`).
- **Operaciones**
  - `listOriginalDemand` (`src/server/services/operations/operation-execution.service.ts:304-372`) filtra `transactions.some.completedAt` entre `from` y `to`.
  - La ventana por defecto son las últimas 24 h (`src/features/admin/crud/operation/operation.mappers.ts:147-162`).
- **Cierre semanal**
  - `src/shared/common/weekly-closing.ts`: `formatClosingDate` ya produce "miércoles 09/12 a las 12", y también están `formatClosingSlot` y `formatDeliveryLeadTimeBetween`.
  - `getNextClosing` está en `src/shared/common/date.helpers.ts:80`.
  - El servicio es `src/server/services/weekly-closing/weekly-closing.service.ts`.
- **Número de pedido**
  - `UserOrder.code = ORD-${Date.now()}-${uuid8}` (`checkout.service.ts:251`).
  - Se ve en `src/features/checkout/finish-order-panel.tsx:284-293`, `src/app/(storefront)/cart/_components/cart-client.tsx:86`, `src/app/(storefront)/my-orders/[orderId]/_components/order-detail-view.tsx:238`, `src/app/(storefront)/my-orders/[orderId]/_components/repeat-order-dialog.tsx:48-49`, `external-payment-details.tsx:49-54` y en los correos (`src/server/services/notifications/customer-email.templates.ts:85,123,137` y `src/server/services/notifications/logistics-content.ts:137,161,202`).
  - "Número de operación" (`order-detail-view.tsx:471-477`) muestra `user_transaction:N` en Mercado Pago.
- **Tarjetas**
  - Catálogo: `src/app/(storefront)/products/_components/product-card.tsx` con `src/features/catalog/_components/compact-purchase.tsx` (botón ancho "Sumar" → `QuantityStepper`).
  - Inicio: `src/features/home/_components/home-offer-card.tsx`, `home-offer-compact-purchase.tsx` y `home-feature-card.tsx`.
  - Similares: `src/app/(storefront)/products/_components/product-mini-card.tsx`, que no agrega.
  - Ficha: `product-details-dialog.tsx` con `src/features/catalog/_components/purchase-panel.tsx`.
  - Abren el panel lateral: `products-client.tsx:145-148`, `home-offer-compact-purchase.tsx:41`, `home-offer-add-button.tsx:34`, `home-combo-add-button.tsx:34` y `product-details-dialog.tsx:198-205`.
  - Hay un lugar reservado sin uso para el favorito en `src/features/catalog/_components/product-card-badges.tsx:5-30`.
  - El contador del encabezado ya cuenta líneas distintas (`src/components/cart-nav-button.tsx:25-27`).
  - Los íconos son lucide-react.
- **Marcas**
  - ABM en `/admin/brands`. Selector en `src/features/admin/crud/product/product-form-dialog.tsx:450-520`.
  - La copia del pedido ya guarda `brandName`, pero `readSnapshotProduct` (`src/shared/common/product-snapshot.ts:44-56`) no la devuelve.
  - La tabla `brand` está **vacía**.
- **Seguimiento**
  - Las 6 etapas del cliente y su mapeo por evento están en `src/shared/common/tracking-display.ts:120-160`.
  - El roll-up del pedido es `src/features/tracking/customer-order-journey.ts` y la pista, siempre horizontal, `src/features/tracking/order-journey-track.tsx`.
  - El evento `package.cartItem.packaged` lo publican `registerDispatch` (tramo de entrada) y `fractionate` (tramo de salida), con `metadata` distinta (`src/server/services/admin/operations-effects/fulfillment-event-builders.ts:138-170`).
  - La promoción de paquete **no publica nada** (`package-effects.ts:74-79`).
- **Ficha de carrito (admin)**: `src/features/admin/crud/operations-cart/operations-cart-detail-form.tsx`, con "Ítem #" en `:468-483` y la facturación en JSON en `:518-519`.
- **Términos**
  - Están en una constante, `src/shared/common/checkout-terms.ts` (`checkout-v4`, primera línea "TEXTO DE PRUEBA").
  - El diálogo es `src/features/checkout/terms-dialog.tsx`.
  - La copia se arma en `buildTermsSnapshot` (`checkout.service.ts:227-234`).
  - No hay modelo `legal_document`, ni página `/terminos`, ni enlace en el pie (`src/features/home/home-content.ts:119-143`).
  - No hay biblioteca de Markdown en `package.json`.
- **Compra y sesión**
  - `confirmAndPay: protectedProcedure` (`src/server/api/routers/checkout.router.ts:40`); el guard es `src/server/api/trpc.ts:126-153`.
  - Solo Google (`src/server/better-auth/config.ts`). Los roles son `user`, `admin` y `superadmin`.
  - El carrito de invitado está en `localStorage` (`src/store/cart-store.ts`).
  - La invitación al tutorial se guarda en el usuario (`src/features/tutorial/tutorial-invitation.decision.ts`).
- **Patrón a imitar para WP6:** la solicitud de proveedor es un formulario público con anti-abuso y revisión en el panel. Está en `src/server/services/supplier-application/supplier-application.service.ts` (límite de frecuencia, campo trampa), `src/app/(storefront)/proveedores/_components/supplier-application-form.tsx`, `src/app/admin/(catalog)/supplier-applications/` y `src/features/admin/crud/supplier-application/`.

## 5. Enfoque y secuencia

- **Un paquete, una rama, un PR.** El orden es WP0 → WP1 → WP4 → WP2 → WP3 → WP5 → WP6:
  - WP0 primero, porque WP2 escribe textos nuevos en el vocabulario nuevo.
  - WP1 es el más urgente, porque desbloquea vender por transferencia.
  - WP4 es chico y reusa el número corto y el comprobante de WP1.
  - WP3 usa el número corto y el formato de cierre de WP1.
  - WP5 publica términos que ya dicen la verdad sobre la fecha de la transferencia.
  - WP6 enlaza a `/terminos`.
- **Lógica pura primero.** Cada regla nueva va en un archivo `*.decision.ts` puro con su test (convención del repo: `payment-attempt.decision.ts`, `checkout-release.decision.ts`), después el servicio y al final la UI.
- **Migraciones:** WP2 (`favorite`), WP5 (`legal_document` + `user_order.termsDocumentId`) y WP6 (`waitlist_entry`, `trial_stage_settings`). WP0, WP1, WP3 y WP4 no migran.
- **Validación:** `pnpm test`, `pnpm typecheck`, `pnpm check` y `pnpm build` por PR, más las specs de Playwright que toca cada paquete (§11).

## 6. Supuestos

| Supuesto | Por qué es razonable | Qué lo invalida | Qué hacer si es falso |
| --- | --- | --- | --- |
| `UserOrder.id` es secuencial y estable | `@default(autoincrement())`, ya se usa en `/my-orders/[id]` | Un reseed o una migración que renumere | Agregar una columna `number` propia, no reusar `code` |
| La `metadata` de `package.cartItem.packaged` distingue el tramo | Los dos productores pasan metadata propia (`fulfillment-event-builders.ts:138-142`) | Las dos ramas mandan la misma metadata | Resolver el tramo leyendo `package.leg` por `packageId` al proyectar el seguimiento |
| Ningún lector supone `completedAt ≥ updatedAt` en pagos externos | `completedAt` se usa para ventana y orden (LIFO) | Un test o reporte compara las dos fechas | Corregir ese lector según ADR 0016, nunca volver a la hora del clic |
| El correo de Google de las personas elegidas coincide con el que anotaron | Es el mismo correo que se pide en el formulario | La persona usa otro correo en Google | El admin corrige el correo del anotado (T6.6) |
| `.env` apunta a la base compartida de producción (`APP_ENV=production`) | Visto el 11/12 | — | **Nunca** migrar ni escribir datos ahí sin el OK de Flavio. Desarrollar contra `./start-database.sh` |

## 7. Plan por fases

### Fase WP0 — Vocabulario "carrito"
**Objetivo:** que ningún texto al cliente llame "pedido" a lo que se está armando ni use "sumar" para agregar productos.
**Tareas:** T0.1, T0.2.
**Dependencias:** ninguna.
**Validación:** grep del §8 sin resultados; tests de vocabulario invertidos y en verde; specs e2e actualizadas.

### Fase WP1 — Pago por transferencia
**Objetivo:** el 10 % se ve y se cobra, el pedido se identifica como #226 y COCO-226, el plazo sale del cierre, y el admin confirma o rechaza desde una vista propia con la fecha del banco.
**Tareas:** T1.1 → T1.9.
**Dependencias:** WP0 mergeado.
**Validación:** tests de decisiones y servicio. A mano, en una base local: confirmar por transferencia, informar, rechazar, informar de nuevo y confirmar con fecha del martes. Verificar que entra en la operación con ventana hasta el miércoles.

### Fase WP4 — Ficha de carrito
**Objetivo:** el diálogo "Ver y editar" muestra primero el pedido vigente legible.
**Tareas:** T4.1.
**Dependencias:** WP1 (número corto, comprobante).
**Validación:** test del mapeo; revisión visual a 1280 px.

### Fase WP2 — Compra ágil
**Objetivo:** agregar desde cualquier tarjeta sin panel, favoritos y marca visible.
**Tareas:** T2.1 → T2.7.
**Dependencias:** WP0.
**Validación:** tests de componentes y servicio. E2E de tarjeta, combos y cantidades actualizados. Migración `favorite` probada en local.

### Fase WP3 — Etapas del seguimiento
**Objetivo:** 8 etapas con detalle y vista vertical en celular.
**Tareas:** T3.1 → T3.4.
**Dependencias:** WP1 (formato de cierre y número).
**Validación:** tests del mapeo con un ítem por cada estado del panel y para la promoción de paquete. Tutorial en verde.

### Fase WP5 — Términos y cierre en un solo lugar
**Objetivo:** un solo texto publicado desde el panel, en `/terminos` y en el checkout, con los ajustes resueltos.
**Tareas:** T5.1 → T5.6.
**Dependencias:** WP1; **Anexo A aprobado por Flavio**.
**Validación:** test del resolvedor de marcadores. Test de checkout que verifica que la copia del pedido guarda el texto resuelto y la versión. Test de "términos cambiados" que rechaza la confirmación.

### Fase WP6 — Primera etapa
**Objetivo:** lista de anotados y compra limitada a habilitados mientras la etapa está activa.
**Tareas:** T6.1 → T6.6.
**Dependencias:** WP5 (enlace a `/terminos`).
**Validación:** test de la decisión de elegibilidad, test del guard en `confirmAndPay` y test de las reglas de la ventana. E2E de la invitación en celular.

### Cierre — tablero de QA
**Objetivo:** el tablero refleja lo hecho.
**Tareas:** T9.1, después de cada merge.

## 8. Desglose de tareas

### T0.1 — Reemplazar el vocabulario en los textos al cliente
- **Archivos:**
  - `src/components/cart-nav-button.tsx`
  - `src/features/cart/_components/cart-sheet-view.tsx`
  - `src/app/(storefront)/cart/page.tsx`
  - `src/app/(storefront)/cart/_components/cart-page-view.tsx`
  - `src/features/catalog/_components/purchase-panel.tsx`
  - `src/features/catalog/_components/compact-purchase.tsx`
  - `src/features/catalog/compact-purchase.ts`
  - `src/features/home/_components/home-combo-add-button.tsx`
  - `src/features/home/_components/home-spotlight-band.tsx`
  - `src/app/(storefront)/my-orders/[orderId]/_components/repeat-order-dialog.tsx`
  - `src/app/(storefront)/products/_components/products-client.tsx`
  - `src/app/(storefront)/products/_components/product-details-dialog.tsx`
  - `src/features/cart/use-cart-sync.ts`
  - `repeat-order.messages.ts`
  - `src/server/services/cart/cart.service.ts:213`
  - `src/features/home/home-content.ts:45`
  - `src/features/home/how-it-works-detail.ts:35`
  - `src/features/tutorial/tutorial-script.ts:144` y la escena de catálogo del tutorial
  - mensajes al cliente en `checkout.service.ts` y `checkout-release.decision.ts`
- **Cambio:** aplicar esta guía. "Pedido" queda solo para lo confirmado: "Mis pedidos", "Pedido #N", "Seguí tu pedido", "Repetir pedido", "Volver a editar el pedido" y el seguimiento.

  | Hoy | Nuevo |
  | --- | --- |
  | Abrir tu pedido (aria/tooltip) | Abrir tu carrito |
  | Tu pedido (título del panel) / Tu pedido \| CoCo / Tu pedido de la semana | Tu carrito / Tu carrito \| CoCo / Tu carrito |
  | Ver pedido completo | Ver carrito completo |
  | Sumar / Sumar al pedido / Sumar combo / Sumar a mi pedido | Agregar al carrito |
  | Ver en tu pedido / En tu pedido (badge) | Ver en el carrito / En el carrito |
  | Producto agregado a tu pedido | Agregado al carrito |
  | Solo en mi pedido (filtro) | Solo en el carrito |
  | Tu pedido está vacío / Pedido vaciado | Tu carrito está vacío / Carrito vaciado |
  | Sumalo / sumalo a tu pedido / sumás / Sumá todos | Agregalo / agregalo al carrito / agregás / Agregá todos |
  | aria "Sumar {name} a tu pedido" / "Sumar {step} más de {name}" | "Agregar {name} al carrito" / "Agregar {step} más de {name}" |
- **Imitar:** `docs/plans/customer-vocabulary-pedido.md`, la misma guía al revés.
- **Depende de:** —
- **Aceptación:**
  - `grep -rnE "\bSum(ar|á|alo)|sumalo|sumás|Tu pedido\b" src --include=*.ts --include=*.tsx | grep -v "src/app/admin\|src/features/admin"` devuelve solo usos sobre pedidos confirmados, revisados uno por uno.
  - El panel del admin no cambia.
- **Cuidado:**
  - "Tu pedido" aparece unas 110 veces; varias se refieren a un pedido confirmado. No usar reemplazo ciego.
  - `my-orders/layout.tsx:43` ("sumarte a la compra") no es agregar productos: queda.

### T0.2 — Invertir los tests de vocabulario
- **Archivos:**
  - `src/features/tutorial/tutorial-script.test.ts:77`
  - `src/features/home/how-it-works-detail.test.ts:71`
  - `src/features/home/home-content.test.ts:99`
  - `src/server/services/checkout/checkout-release.decision.test.ts:136`
  - `src/features/catalog/compact-purchase.test.ts`
  - e2e: `e2e/smoke.spec.ts`, `e2e/catalog-product-card.spec.ts`, `e2e/product-card-grid.spec.ts`, `e2e/home-offer-quantity.spec.ts`, `e2e/home-combo.spec.ts` y `e2e/checkout-en-tu-pedido.spec.ts`
- **Cambio:** donde el test prohíbe "carrito" en textos de armado, pasa a prohibir "sumar" y "Tu pedido". `src/shared/common/tracking-display.test.ts:128` **queda**: el seguimiento habla del pedido confirmado.
- **Depende de:** T0.1.
- **Aceptación:** `pnpm test` y las specs listadas en verde.

### T1.1 — Monto congelado y opciones de pago (#138)
- **Archivos:** `src/features/checkout/finish-order.container.tsx:134-153`, `src/features/checkout/payment-sheet.tsx:86-112`, `src/features/checkout/finish-order-panel.tsx:157-185`.
- **Cambio:**
  - Con un intento abierto, "Falta el pago" muestra `transaction.amount` y su desglose congelado (`subtotalAmount`, `transferDiscountPercent`, `transferDiscountAmount`), nunca un recálculo con el % actual.
  - En la hoja de pago, la transferencia dice "Transferencia bancaria · $ 42.570 (10 % de descuento)" en lugar de "Ahorrás $X".
- **Imitar:** `src/shared/common/transfer-discount.ts` (`decideAttemptCharge`).
- **Aceptación:** test del contenedor: un intento abierto en $ 47.300 con el % ya en 10 sigue mostrando $ 47.300. Un carrito nuevo muestra $ 42.570 y la línea "Descuento por transferencia (10 %) − $ 4.730".
- **Cuidado:** no tocar la regla de reuso de `payment-charge.decision.ts:23`. Para que el #226 reciba el descuento se rechaza su comprobante (T1.6) y se informa otra transferencia.

### T1.2 — Número de pedido y referencia (#139)
- **Archivos:**
  - `src/shared/common/order-number.ts` [NEW]: `formatOrderNumber(id: number): string` devuelve "Pedido #226"; `transferReference(id: number): string` devuelve "COCO-226".
  - Los lugares del §4 donde se ve el número de pedido.
  - `src/app/(storefront)/my-orders/_components/order-list-pane.tsx`.
- **Cambio:**
  - Reemplazar `order.code` por `formatOrderNumber(order.id)` en todo lo que ve el cliente, correos incluidos.
  - En el carrito: "Pedido #226 · Seguí tu pedido desde acá", con enlace.
  - Agregar "Pedido #226" a cada fila de Mis pedidos.
  - Quitar "Número de operación" (`order-detail-view.tsx:471-477`).
  - En `external-payment-details.tsx`, la referencia es `transferReference(order.id)`.
  - En el panel, mostrar "#226 · ORD-…" en Pagos y Carritos, y permitir buscar por número en `payment.data.ts:148-165`.
- **Aceptación:**
  - Test de los helpers.
  - Grep de `order.code` o `\.code\b` en `src/app/(storefront)`, `src/features/checkout` y `src/server/services/notifications` sin usos visibles al cliente.
- **Cuidado:**
  - Los errores de checkout dicen "Referencia #${attempt.id}" (`checkout.service.ts`, `getPaymentRedirectUrl`). Ese "#241" es un intento y se confundiría con "Pedido #226": pasarlo a "Referencia de pago 241".
  - Revisar los fixtures del tutorial que muestran `ORD-…`.

### T1.3 — La transferencia no vence: el cierre es la meta (#141)
- **Archivos:**
  - `src/server/services/checkout/checkout.service.ts:1148-1152` (sin `expiresAt` para `external`) y `:1275-1306` (no rechazar el comprobante por tiempo).
  - `src/server/services/checkout/payment-attempt.decision.ts` (`isSpentPaymentAttempt` recibe `provider`; un `external` pendiente nunca está gastado por tiempo).
  - `src/server/services/payments/external/external-payment-config.service.ts` y `src/schemas/admin/payment.schemas.ts` (quitar `expiresInHours` del formulario; el parseo tolera la clave vieja).
  - `payments-admin-client.tsx:795-808`.
- **Cambio:** las transferencias nuevas se crean sin vencimiento. Las pendientes con `expiresAt` vencido (por ejemplo, el #249) también se tratan como vigentes.
- **Aceptación:** tests de la decisión:
  - `external` pendiente con `expiresAt` pasado → no gastado.
  - Mercado Pago, igual que hoy.
  - `declareExternalReceipt` acepta después del antiguo vencimiento.
- **Cuidado:** `isSpentPaymentAttempt` alimenta la idempotencia de `confirmAndPay`. Un `external` pendiente, sin comprobante y sin vencimiento se **reusa** al reconfirmar con el mismo medio, que es lo correcto. Ver `checkout.payment-switch.test.ts`.

### T1.4 — Pantalla "Datos para transferir" (#141)
- **Archivos:** `src/features/checkout/external-payment-details.tsx`, `src/app/(storefront)/my-orders/[orderId]/_components/external-payment-panel.tsx`, `src/server/services/notifications/customer-email.templates.ts:130-142`, `src/schemas/admin/payment.schemas.ts`.
- **Cambio:**
  - Debajo de los datos, poner este texto: «Poné COCO-226 en el concepto de la transferencia, así la identificamos rápido. Para que tu pedido entre en la compra de esta semana, transferí antes del {formatClosingDate(getNextClosing(now))}.»
  - Bloque «¿Ya transferiste? Cargá el número de comprobante que te dio tu banco. Con eso buscamos tu transferencia.»
  - Después de informar: «Estamos verificando tu transferencia. Te avisamos cuando esté acreditada.»
  - El correo de transferencia pendiente cambia "Vence el …" por la misma meta.
  - "Instrucciones" pasa a llamarse "Nota adicional (opcional)" y solo se muestra si tiene texto.
  - Validar el CBU (22 dígitos), el CUIT (11 dígitos, con o sin guiones) y el alias (6–20, `[A-Za-z0-9.-]`).
- **Imitar:** `formatClosingDate` (`src/shared/common/weekly-closing.ts:67`).
- **Aceptación:** tests de vista con un "ahora" fijo:
  - El lunes 07/12 sale "miércoles 09/12 a las 12".
  - El jueves 10/12 sale "miércoles 16/12 a las 12".
  - Ningún formato numérico tipo "7/12/26".
- **Cuidado:** el cierre se lee del proveedor `WeeklyClosingProvider` en cliente o de `getWeeklyClosingSchedule` en servidor. No usar `DEFAULT_WEEKLY_CLOSING`.

### T1.5 — Confirmar con la fecha de la transferencia (#142, #127, ADR 0016)
- **Archivos:** `src/schemas/admin/payment.schemas.ts` (input de liquidación + `transferredAt: Date`), `src/server/services/admin/payment.service.ts:182-235`, `src/server/services/checkout/checkout.data.ts:655-672`.
- **Cambio:**
  - `settleExternalTransaction` guarda `completedAt = transferredAt`.
  - La auditoría agrega `metadata.settledAt = now`.
  - Validación: `transferredAt ≤ now`. Si es anterior a la creación del intento, se acepta con un aviso en el diálogo.
- **Aceptación:** test de servicio: confirmar el jueves con fecha del martes deja `completedAt` en el martes, y `listOriginalDemand` con ventana hasta el miércoles 12:00 incluye la demanda.
- **Cuidado:** `submitOrderForCompletedPayment` publica eventos con la hora del clic. No mezclar: la hora del evento es la de la acción; la del pago es la del banco.

### T1.6 — Rechazar sin dar por fallido el pedido (#142)
- **Archivos:** `src/server/services/admin/payment.service.ts:237-273`, `src/schemas/admin/payment.schemas.ts:297-309`, `src/server/services/notifications/customer-email.templates.ts` (`rejected`), `order-headline.ts`, `order-detail-view.tsx`, `src/features/checkout/finish-order.container.tsx`.
- **Cambio:**
  - El input pasa a `{ reason: "amountMismatch" | "notFound" | "other", detail?: string }`, con `detail` obligatorio si es `other`.
  - Se quita `updateOrderStatus(..., "failed")`.
  - `failureCode` sigue en `external_rejected`. `failureMessage` lleva el texto al cliente ("El monto no coincide con el del pedido ($ 42.570)", "No encontramos la transferencia", o el `detail`).
  - El correo `rejected` incluye el motivo y las dos salidas.
  - En Mis pedidos, mientras el último intento sea un `external` fallido y el pedido siga `pending`, se ve el aviso con el motivo y los botones "Informar otra transferencia" y "Pagar con Mercado Pago". Los dos usan el camino de cambio de medio que ya existe en `confirmAndPay`.
- **Aceptación:**
  - Test de servicio: rechazar deja el intento `failed` y el pedido `pending`. Reconfirmar con `external` crea un intento nuevo en el mismo pedido.
  - Test de vista: el motivo aparece.
- **Cuidado:**
  - Revisar quién lee `failureCode === "external_rejected"` antes de tocarlo.
  - El texto del panel "el usuario ve el motivo" (`payments-admin-client.tsx:170`) pasa a ser cierto.

### T1.7 — Vista "Transferencias por verificar" y contador (#142)
- **Archivos:**
  - `src/app/admin/payments/_components/payments-admin-client.tsx` (pestaña nueva).
  - `src/app/admin/payments/_components/payment.mappers.ts:43-53` (columna "Refs" con el comprobante).
  - `src/server/services/payments/payment.data.ts` (select + filtro `declaredOnly`).
  - `src/server/api/routers/admin/payment.router.ts` (`listDeclaredTransfers`, `countDeclaredTransfers`).
  - `src/features/admin/shell/admin-nav.ts:79` (contador en "Pagos").
- **Cambio:**
  - La pestaña lista los intentos `external` pendientes con comprobante.
  - Columnas: Pedido (#226), Cliente, Monto esperado, Comprobante, Referencia (COCO-226), Informado (fecha y hora).
  - Las filas informadas antes del último cierre llevan la etiqueta "Antes del cierre del 09/12".
  - Acciones por fila:
    - "Confirmar acreditación", que abre un diálogo con fecha y hora precargadas con `declaredReceiptAt`, el comprobante precargado y una nota opcional.
    - "Rechazar", con los motivos de T1.6.
  - El detalle del intento muestra quién confirmó o rechazó y cuándo (leer `AuditLog`).
- **Imitar:** el diálogo de liquidación actual (`payments-admin-client.tsx:131-186`).
- **Aceptación:**
  - Test de datos: solo entran pendientes `external` con comprobante.
  - Test del contador.
  - Revisión visual a 1280 px.
- **Cuidado:** el shell del panel hoy no tiene contadores. Agregar la consulta sin bloquear el render del menú (query del cliente con `staleTime`).

### T1.8 — "Nueva operación" alineada al cierre (ADR 0016)
- **Archivos:** `src/features/admin/crud/operation/operation.mappers.ts:147-162`, `operation-create-dialog.tsx`, `operation-review-dialog.tsx`, `src/server/api/routers/admin/` (router de operaciones: `suggestWindow`), servicio de operaciones.
- **Cambio:**
  - La ventana sugerida es "Hasta" = el último cierre pasado (`getWeeklyClosingSchedule` + un helper `getPreviousClosing` [NEW] junto a `getNextClosing`) y "Desde" = el `completedAt` más antiguo de demanda pagada sin agrupar; si no hay, el cierre anterior.
  - Aviso en el alta y en la revisión: "N transferencias informadas antes del cierre sin verificar · Ver", con enlace a la pestaña de T1.7.
- **Aceptación:** test del cálculo de ventana con demanda rezagada del 01/12 → "Desde" = 01/12.
- **Cuidado:** no cambiar `listOriginalDemand` ni la huella de la revisión (ADR 0006). Esto es solo lo que se precarga.

### T1.9 — Glosario del panel
- **Archivos:** `src/features/admin/glossary/data/*.ts`.
- **Cambio:** entradas para "Fecha de la transferencia" y "Pedido #N". `glossary.data.test.ts` en verde.
- **Depende de:** T1.2, T1.5.

### T4.1 — Ficha de carrito legible (#143)
- **Archivos:** `src/features/admin/crud/operations-cart/operations-cart-detail-form.tsx`, `src/server/services/admin/operations-cart.data.ts` (incluir el nombre del producto y el pago con su comprobante), `src/features/admin/crud/_components/crud-json-preview.tsx`.
- **Cambio:** orden nuevo:
  1. **Pedido vigente:** "#226 · ORD-…", estado, pagos del pedido (medio, monto en ARS, estado, comprobante o "Sin informar") y entrega (modo + punto o dirección).
  2. Ítems del carrito, editables como hoy, con el nombre del producto.
  3. Facturación en campos (nombre, dirección, ciudad). Si no se puede parsear, se ve en la sección técnica.
  4. **Historial**, plegado: pedidos y pagos cancelados o fallidos.
  5. **Datos técnicos (JSON)**, plegado.
- **Imitar:** el nombre de producto de `src/app/admin/(operation)/carts/[cartId]/_components/cart-item-trace-card.tsx:199-203`.
- **Depende de:** T1.2.
- **Aceptación:** ningún "Ítem #" ni JSON visible sin desplegar; test del mapeo de facturación.

### T2.1 — Control de la tarjeta: carrito abajo a la derecha (#135)
- **Archivos:** `src/features/catalog/_components/compact-purchase.tsx`, `src/features/catalog/compact-purchase.ts`, `src/app/(storefront)/products/_components/product-card.tsx`, `src/features/home/_components/home-offer-compact-purchase.tsx`, `src/features/home/_components/home-offer-card.tsx`.
- **Cambio:**
  - El botón ancho "Sumar" se reemplaza por un botón redondo con `ShoppingCartIcon` de lucide (aria "Agregar al carrito"), a la derecha de la fila del precio.
  - Al agregar, se suma el mínimo (`getInitialPurchaseQuantity`) y el botón pasa al `QuantityStepper` compacto, en la fila debajo del precio.
  - En el mínimo, "−" quita el producto y vuelve el ícono.
  - Con cantidad fija, una etiqueta de cantidad y una ✕ para quitar.
- **Aceptación:** test de `compact-purchase`: alta → selector, baja al mínimo → ícono. E2E `catalog-product-card.spec.ts` y `home-offer-quantity.spec.ts` actualizadas.
- **Cuidado:** conservar el manejo de foco y el `aria-live` existentes (`compact-purchase.tsx:63-120`).

### T2.2 — Sin panel lateral al agregar y aviso breve
- **Archivos:** `src/app/(storefront)/products/_components/products-client.tsx:145-148`, `src/features/home/_components/home-offer-compact-purchase.tsx:41`, `home-offer-add-button.tsx:34`, `home-combo-add-button.tsx:34`, `src/app/(storefront)/products/_components/product-details-dialog.tsx:198-205`, `src/features/cart/use-cart-sync.ts:272,283-298`.
- **Cambio:**
  - Quitar `openMiniCart()` de las cinco altas.
  - En la primera alta de un producto (0 → mínimo), un toast de sonner "Agregado al carrito" de corta duración, con o sin sesión. Los combos dicen "Combo agregado al carrito".
  - Los + y − no muestran aviso.
- **Aceptación:**
  - E2E: agregar 3 productos del catálogo sin que aparezca el diálogo del panel; el contador del encabezado muestra 3.
  - El panel sigue abriendo desde el ícono del encabezado.

### T2.3 — Ficha, spotlight y similares
- **Archivos:** `src/features/catalog/_components/purchase-panel.tsx:133-210`, `product-details-dialog.tsx`, `src/features/home/_components/home-feature-card.tsx:41-61`, `src/app/(storefront)/products/_components/product-mini-card.tsx`.
- **Cambio:**
  - Ficha y spotlight: el botón ancho "Agregar al carrito" pasa al selector cuando el producto está en el carrito. La ficha **no se cierra** al agregar.
  - Mini-tarjeta de similares: botón de carrito + selector compacto (T2.1) y corazón (T2.5).
- **Depende de:** T2.1, T2.2.
- **Aceptación:** E2E: desde la ficha, agregar y subir la cantidad sin que se cierre.

### T2.4 — Marca en una línea propia (#144)
- **Archivos:** `src/shared/common/product-snapshot.ts:44-56` (devolver `brandName`), `product-card.tsx`, `home-offer-card.tsx`, `product-mini-card.tsx`, `src/app/(storefront)/my-orders/[orderId]/_components/order-detail-view.tsx:104,345`.
- **Cambio:** una línea con la marca arriba del nombre, en mayúsculas chicas o en texto atenuado según el estilo de `product-details-dialog.tsx:89-93`. Sin marca, no hay línea.
- **Aceptación:** test de `readSnapshotProduct` con y sin `brandName`; test de vista de la tarjeta.
- **Cuidado:** los nombres de pedidos viejos no cambian (son copias). Los datos (LIV, Entre Nuts, Kuati y los 5 renombres) los carga Flavio (§12).

### T2.5 — Favoritos: modelo y API (#136)
- **Archivos:** `prisma/schema.prisma` (`Favorite` [NEW]: `id`, `userId`, `productId`, `createdAt`, `@@unique([userId, productId])`, `@@map("favorite")`, FK con `onDelete: Cascade`), `prisma/migrations/<fecha>_favorite/` [NEW], `src/server/services/favorites/favorites.service.ts` [NEW], `src/server/api/routers/favorites.router.ts` [NEW] (`list`, `add`, `remove`; `protectedProcedure`), registro en `src/server/api/root.ts`.
- **Cambio:** `list` devuelve los productos favoritos con sus condiciones vigentes, usando la misma consulta del catálogo. Los que no tienen condiciones vigentes van marcados `available: false`.
- **Aceptación:** tests de servicio: `add` es idempotente, `remove` es idempotente, y un producto sin condiciones vigentes vuelve `available: false`.
- **Cuidado:** la migración se prueba en local. Aplicarla en la base compartida solo con OK de Flavio.

### T2.6 — Favoritos: UI
- **Archivos:**
  - `src/features/catalog/_components/favorite-toggle.tsx` [NEW]: corazón vacío o lleno, aria "Guardar en favoritos" / "Quitar de favoritos".
  - `src/features/catalog/_components/product-card-badges.tsx` (lugar `favorite`, arriba a la derecha sobre la foto).
  - `product-details-dialog.tsx` (sobre la foto principal) y `product-mini-card.tsx`.
  - `src/components/app-navbar.tsx` (corazón junto al carrito, con enlace a `/favorites`), `src/components/user-menu.tsx`, `src/components/mobile-nav-menu.tsx`.
  - `src/app/(storefront)/favorites/page.tsx` [NEW] y `layout.tsx` [NEW] (`requireUser()`, `PageHeader eyebrow="Mi cuenta"` título "Mis favoritos").
- **Cambio:**
  - Mis favoritos reusa `ProductCard` con T2.1 y T2.2.
  - Los no disponibles se ven atenuados, con "Esta semana no está" y sin botón de carrito.
  - Sin sesión, tocar el corazón guarda `{productId}` en `sessionStorage` y lleva a ingresar con vuelta a la misma página. Al volver con sesión, se aplica y se limpia.
- **Imitar:** `src/app/(storefront)/my-orders/layout.tsx:28-33`.
- **Aceptación:** E2E: con sesión, marcar un favorito, abrir `/favorites` y agregar al carrito desde ahí. Sin sesión, el corazón lleva al ingreso.

### T2.7 — Marca y favoritos en el tutorial
- **Archivos:** `src/features/tutorial/tutorial-fixtures.ts` y las escenas del catálogo.
- **Cambio:** las escenas muestran el nuevo control de tarjeta. El corazón queda inerte, porque el tutorial no escribe datos (ADR 0012).
- **Aceptación:** `tutorial-script.test.ts` en verde.

### T3.1 — Mapeo de 8 etapas (#140)
- **Archivos:** `src/shared/common/tracking-display.ts:120-160` (`userTrackingStages`, `userTrackingStageByEventType`), `src/features/tracking/customer-order-journey.ts`, `src/server/services/tracking/tracking-event.service.ts:447-500`.
- **Cambio:** etapas y eventos:

  | Etapa (cliente) | Se alcanza con |
  | --- | --- |
  | 1 Pedido confirmado | `submittedToOrder` (queda completa en cuanto se alcanza la 2) |
  | 2 Esperando el cierre | `submittedToOrder` |
  | 3 Confirmación del proveedor | `includedInOperation`, `allocatedToLotItem`, `includedInSupplierOrder`, `supplierConfirmed` |
  | 4 En manos del transporte | `packaged` del tramo de **entrada** (registro del despacho) |
  | 5 En viaje | `movedInInternalShipment` |
  | 6 Preparando tu pedido | `receivedAtWarehouse` |
  | 7 Listo para entregar | `packaged` del tramo de **salida** (fraccionamiento o promoción), `movedInEndUserShipment` |
  | 8 Entregado | `delivered` |

  La etapa actual es la más alta alcanzada, como hoy. Los avisos (rollover, excepción, cancelación, cantidad, `arrivedAtPickupPoint`) siguen siendo avisos.
- **Aceptación:**
  - Test con un ítem por cada estado del panel → etapa esperada.
  - Un `packaged` de salida después de `receivedAtWarehouse` da la etapa 7, no la 4.
- **Cuidado:**
  - **La promoción de paquete no publica evento** (`package-effects.ts:74-79`): un paquete de un solo cliente promovido se quedaría en la etapa 6. Default: publicar `package.cartItem.packaged` del tramo de salida al promover, con una clave nueva que incluya el tramo. **No cambiar `packagedKey`**: las claves viejas están en el outbox.
  - Verificar primero que `metadata` distingue el productor (supuestos, §6).

### T3.2 — Líneas de detalle
- **Archivos:** `src/shared/common/tracking-display.ts`, `src/features/tracking/customer-order-journey.ts`, `src/shared/common/weekly-closing.ts`.
- **Cambio:** una línea para la etapa actual:

  | Etapa | Texto de la línea |
  | --- | --- |
  | 1 | Tu pago está acreditado. |
  | 2 | Entra en la compra del {formatClosingDate(primer cierre posterior a completedAt)}. Si ese cierre ya pasó: Cerró la compra del {fecha}. Estamos haciendo el pedido al proveedor. |
  | 3, antes de confirmar | Hicimos la compra y esperamos que el proveedor la confirme. |
  | 3, con `supplierConfirmed` | El proveedor confirmó tu compra y está preparando el envío. |
  | 4 | El proveedor entregó la mercadería al camión. |
  | 5 | Tu pedido viaja de Buenos Aires a Ushuaia. |
  | 6 | Llegó a Ushuaia y lo estamos armando. |
  | 7 | Según `deliveryPreference`: retiro en depósito → Ya podés retirarlo en {lugar y horario que hoy muestra la página del pedido}; punto de retiro → Lo llevamos a {nombre del punto}. Te avisamos cuando llegue (con `arrivedAtPickupPoint`: Ya está en {punto}); domicilio → Lo llevamos a tu casa. |
  | 8 | Sin línea. |
- **Aceptación:** tests por línea, incluido el cierre ya pasado y los tres modos de entrega.

### T3.3 — Vista vertical en celular y pedido sin pagar
- **Archivos:** `src/features/tracking/order-journey-track.tsx:22-69`, `src/app/(storefront)/my-orders/[orderId]/_components/order-detail-view.tsx:218-222`.
- **Cambio:**
  - Por debajo de `sm`, lista vertical con la línea de detalle bajo la etapa actual. Desde `sm`, horizontal.
  - Sin pago: 8 etapas sin marcar y el título "Falta el pago" (o "Falta tu transferencia"), como hoy.
- **Aceptación:** test de vista en los dos anchos y revisión en 375 px.

### T3.4 — Tutorial y correos
- **Archivos:** `src/features/tutorial/tutorial-fixtures.ts`, `src/features/tutorial/tutorial-script.ts:214` ("Suele tardar…"), `src/server/services/notifications/logistics-content.ts`, `src/server/services/tracking/tracking-email.test.ts`.
- **Cambio:** las escenas y los correos usan las 8 etapas y sus nombres.
- **Aceptación:** tests de tutorial y de correo en verde.

### T5.1 — Modelo de documento legal (ADR 0009)
- **Archivos:**
  - `prisma/schema.prisma`:
    - `LegalDocument` [NEW]: `id`, `kind LegalDocumentKind`, `version Int`, `body Text`, `active Boolean @default(false)`, `publishedAt DateTime?`, `createdById String?`, timestamps, `@@unique([kind, version])`, `@@map("legal_document")`.
    - `enum LegalDocumentKind { terms privacy returns }`.
    - `UserOrder.termsDocumentId Int?` con su relación.
  - `prisma/migrations/<fecha>_legal_document/` [NEW]: índice único parcial `WHERE active` por `kind`, más el **insert de la versión 1 activa con el Anexo A**.
- **Aceptación:** la migración aplica en local. Dos activos del mismo `kind` fallan por el índice.
- **Cuidado:** no hay texto de respaldo en código. Sin versión activa, el checkout **rechaza** confirmar con un mensaje claro.

### T5.2 — Marcadores
- **Archivos:** `src/shared/common/legal-placeholders.ts` [NEW]: `resolveLegalPlaceholders(body: string, input: { schedule: WeeklyClosingSchedule; transferDiscountPercent: number | null }): string` y `findUnknownPlaceholders(body: string): string[]`.
- **Cambio:**
  - `{cierre}` → "los miércoles a las 12" (`weekdayPlural` + `formatClosingTime`).
  - `{plazo_entrega}` → "entre 7 y 10 días" (`formatDeliveryLeadTimeBetween`).
  - `{descuento_transferencia}` → "10 %"; sin descuento, "0 %", y el panel lo marca en la vista previa.
- **Aceptación:**
  - Tests de los tres marcadores, con otros valores de cierre.
  - Un marcador desconocido aparece en `findUnknownPlaceholders`.

### T5.3 — Servicio, panel y publicación
- **Archivos:** `src/server/services/legal/legal-document.service.ts` [NEW], `src/server/api/routers/admin/legal-document.router.ts` [NEW], `src/app/admin/(catalog)/legal/page.tsx` [NEW] + `_components/` [NEW], `src/features/admin/shell/admin-nav.ts`.
- **Cambio:**
  - Lista de versiones, nueva versión a partir de la activa y edición de un borrador (inactivo, sin `publishedAt`).
  - Vista previa resuelta y "Publicar", que es una transacción: desactiva la activa y activa la nueva con `publishedAt = now`.
  - Guardar rechaza marcadores desconocidos.
  - Leer requiere `adminProcedure`; guardar y publicar, `superadminProcedure`, como la configuración del pago externo.
  - Todo queda auditado con `writeAdminAuditLog`.
- **Aceptación:** tests de servicio: publicar deja una sola activa; una versión publicada no se edita.

### T5.4 — Página `/terminos` y pie
- **Archivos:** `src/app/(storefront)/terminos/page.tsx` [NEW], `src/features/home/home-content.ts:119-143` (columna del pie con "Términos y condiciones"), `package.json` (`react-markdown`), `docs/README.md`.
- **Cambio:** la página muestra la versión activa resuelta y "Versión N · publicada el DD/MM/AAAA", y se renderiza por pedido (la enmienda de ADR 0009 lo permite). Enlace en el pie.
- **Aceptación:** test de render. E2E de humo: el pie lleva a `/terminos` y no aparece "TEXTO DE PRUEBA".

### T5.5 — Checkout con la versión aceptada
- **Archivos:** `src/server/services/checkout/checkout.service.ts:227-234,649,686,1116-1118`, `checkout.data.ts:427-428`, `src/schemas/checkout.schemas.ts:135`, `src/features/checkout/terms-dialog.tsx`, `finish-order.container.tsx:239-243`; se borra `src/shared/common/checkout-terms.ts`.
- **Cambio:**
  - El estado del checkout trae `{ termsDocumentId, version, publishedAt, text (resuelto) }`.
  - `confirmAndPay` recibe `termsDocumentId` y **rechaza** si no es el activo: «Actualizamos los términos. Revisalos y volvé a confirmar.» Es el mismo criterio que el monto (ADR 0015).
  - `termsSnapshot = { documentId, version, publishedAt, text, acceptedAt }` y `UserOrder.termsDocumentId`.
  - El título del diálogo pasa a ser "Términos y condiciones".
- **Aceptación:** tests:
  - La copia guarda el texto resuelto y la versión.
  - Publicar v2 entre la vista y la confirmación rechaza.
  - Cambiar el cierre después no cambia la copia.
- **Cuidado:** el tutorial tiene su propio texto (`tutorial-fixtures.ts:253`). Queda, sin la línea de prueba.

### T5.6 — Cierre en un solo lugar (#133)
- **Archivos:** `src/features/tutorial/tutorial-script.ts:123` (derivar de `tutorialWeeklyClosing` con los formateadores) y `src/app/admin/(catalog)/weekly-closing/_components/weekly-closing-client.tsx:80-85` (valores iniciales desde `DEFAULT_WEEKLY_CLOSING`).
- **Aceptación:** `grep -rn "7 a 10\|7 y 10\|miércoles" src --include=*.ts --include=*.tsx | grep -v test | grep -v admin/glossary` solo devuelve el formateador de días y los fixtures documentados.

### T6.1 — Modelos de la primera etapa
- **Archivos:** `prisma/schema.prisma`:
  - `WaitlistEntry` [NEW]: `id`, `name`, `email` (guardado en minúsculas, `@unique`), `whatsapp String?`, `enabledAt DateTime?`, `enabledById String?`, `createdAt`, `updatedAt`, `@@map("waitlist_entry")`.
  - `TrialStageSettings` [NEW]: singleton `id @default(1)`, `enabled Boolean @default(false)`, timestamps, `@@map("trial_stage_settings")`, igual que `WeeklyClosingSettings`.
  - Migración [NEW].
- **Aceptación:** la migración aplica en local.
- **Cuidado:** se crea con la etapa **apagada**: la prende Flavio cuando quiera (§12).

### T6.2 — Anotarse (público)
- **Archivos:** `src/schemas/waitlist.schemas.ts` [NEW], `src/server/services/waitlist/waitlist.service.ts` [NEW], `src/server/api/routers/waitlist.router.ts` [NEW] (`join: publicProcedure`), registro en `root.ts`.
- **Cambio:**
  - Valida nombre, correo y WhatsApp opcional.
  - Tiene campo trampa y límite de frecuencia.
  - Un correo repetido no da error: «Ya estás en la lista.»
- **Imitar:** `src/server/services/supplier-application/supplier-application.service.ts`.
- **Aceptación:** tests: alta, repetido sin distinguir mayúsculas, trampa descartada en silencio.

### T6.3 — Quién puede confirmar
- **Archivos:** `src/server/services/waitlist/purchase-eligibility.decision.ts` [NEW]: `canConfirmOrders(input: { trialEnabled: boolean; role: UserRole; email: string; enabledEmails: ReadonlySet<string> }): boolean`. También `checkout.service.ts` (guard al inicio de `confirmAndPay`, antes de crear nada) y `checkout.router.ts` (`eligibility` query).
- **Cambio:**
  - Con la etapa apagada, todos pueden.
  - Los admins siempre pueden.
  - Si no, solo si el correo de la sesión, en minúsculas, está habilitado.
  - Rechazo `FORBIDDEN`: «Estamos en etapa de prueba: por ahora solo pueden confirmar pedidos las personas del primer grupo.»
- **Aceptación:** tests de la decisión (todas las combinaciones). Test de servicio: un no habilitado no crea pedido ni intento.

### T6.4 — Ventana "Estamos por arrancar"
- **Archivos:** `src/features/waitlist/_components/waitlist-invitation.tsx` [NEW], `src/features/waitlist/waitlist-invitation.decision.ts` [NEW], `src/app/(storefront)/layout.tsx`, `src/features/tutorial/tutorial-invitation.decision.ts`.
- **Cambio:**
  - Textos del ticket #134: título, texto, campos, botón "Anotarme", enlace "Ahora no, solo quiero mirar", confirmación «Ya estás en la lista. Te escribimos para contarte si quedaste en el primer grupo.»
  - Debajo, en chico: «Usamos tus datos solo para avisarte sobre CoCo.» con enlace a `/terminos`.
  - Reglas:
    - Solo con la etapa activa.
    - Una vez por navegador (`localStorage` `coco.waitlist.seenAt`); si la cierran, no vuelve por 30 días.
    - Nunca después de anotarse en ese navegador (`coco.waitlist.joined`), ni a una sesión habilitada o admin.
    - No sale en `/login`.
  - Con sesión, el formulario se precarga con nombre y correo.
  - En celular es una hoja inferior a todo el ancho, que se cierra con la cruz o deslizando.
  - La invitación al tutorial no se muestra mientras la persona no pueda comprar.
- **Aceptación:** tests de la decisión (primera visita, cerrada hace 10 y 31 días, anotada, habilitada, etapa apagada). E2E en 375 px.

### T6.5 — Carrito de alguien no habilitado
- **Archivos:** `src/features/checkout/finish-order-panel.tsx`, `finish-order.container.tsx`.
- **Cambio:**
  - Con la etapa activa y sin habilitación, "Confirmar pedido" queda deshabilitado con el aviso de T6.3.
  - Si la persona no está anotada, aparece "Anotarme", que abre el formulario de T6.4.
  - Si está anotada, «Ya estás en la lista: te avisamos.»
- **Aceptación:** test de vista con los tres estados.

### T6.6 — Panel "Primera etapa"
- **Archivos:** `src/app/admin/(catalog)/waitlist/page.tsx` [NEW] + `_components/` [NEW], `src/server/api/routers/admin/waitlist.router.ts` [NEW], `src/features/admin/shell/admin-nav.ts`.
- **Cambio:**
  - Interruptor "Etapa de prueba".
  - Contador "Habilitadas: 12 de 30", sin bloqueo.
  - Tabla (fecha, nombre, correo, WhatsApp, habilitada) con casilla de habilitar y correo editable.
  - "Agregar a mano".
  - "Exportar CSV" (fecha, nombre, correo, WhatsApp, habilitada, fecha de habilitación).
  - Por fila, "Escribir por WhatsApp" (`https://wa.me/<número>?text=` con un mensaje precargado) y "Copiar correo".
  - Todo queda auditado.
- **Imitar:** `src/app/admin/(catalog)/supplier-applications/` y `src/features/admin/crud/supplier-application/`.
- **Aceptación:** tests del router (permisos de admin) y del CSV (comillas y comas escapadas).
- **Cuidado:** el número de WhatsApp es texto libre. Normalizarlo a dígitos para el enlace; si no se puede, no mostrar el botón.

### T9.1 — Tablero de QA
- **Archivos:** `scripts/qa-ticket-triage.data.ts` (entradas nuevas), `pnpm qa:triage` (simulación) y después `--apply --actor-email <superadmin>` **solo con OK de Flavio**.
- **Cambio:** después del merge de cada paquete, los tickets pasan a **Re-test** con una nota de qué mirar:

  | Paquete | Tickets |
  | --- | --- |
  | WP0 | #132 queda **pendiente** con una nota: solo se hizo el vocabulario; los textos van con WP7. |
  | WP1 | #138, #139, #141, #142, #127 |
  | WP4 | #143 |
  | WP2 | #135, #136, #144 (después de que Flavio cargue las marcas) |
  | WP3 | #140 |
  | WP5 | #137, #133. #126: nota "Superado por #137" y papelera. |
  | WP6 | #134 |

  La nota de #138 dice: «El pedido #226 conserva $ 47.300 porque se confirmó sin descuento. Para probar: rechazar su comprobante con "El monto no coincide", informar otra transferencia y ver $ 42.570.»
- **Aceptación:** la simulación muestra exactamente esos cambios.

## 9. Temas transversales

- **Datos, esquema y migraciones:** tres migraciones (WP2, WP5, WP6), todas aditivas. WP5 inserta la versión 1. No hay backfill: `UserOrder.termsDocumentId` queda nulo en pedidos viejos, que conservan su `termsSnapshot`. Las transferencias pendientes viejas siguen con su `expiresAt`, que deja de leerse para `external`.
- **Configuración:** `PaymentProviderConfig.settings` del `external` pierde `expiresInHours` (se tolera al leer) y gana validación de CBU, CUIT y alias. No hay variables de entorno nuevas.
- **Seguridad y permisos:**
  - Liquidar y rechazar siguen como hoy.
  - Publicar términos y prender la etapa: `superadminProcedure`.
  - Anotarse es público, con campo trampa y límite de frecuencia.
  - La elegibilidad se valida **en el servidor** (T6.3); la UI solo la refleja.
  - El CSV tiene datos personales: solo admins y sin enlace público.
- **Observabilidad:** todas las acciones del panel nuevas escriben `AuditLog`. Los rechazos de `confirmAndPay` por elegibilidad o por términos cambiados se registran con `appLogger` y un código estable.

## 10. Riesgos de ejecución (globales)

- **Base compartida:** `.env` apunta a la base de producción (`APP_ENV=production`). Migrar, sembrar o correr `qa:triage --apply` contra ella requiere OK explícito de Flavio. Desarrollar con `./start-database.sh`.
- **Orden de deploy:** cada migración se aplica **antes** de desplegar el código que la usa (`pnpm db:migrate`).
- **Registros fáciles de olvidar:**
  - routers nuevos en `src/server/api/root.ts`;
  - entradas del panel en `admin-nav.ts`;
  - modelos y enums nuevos en el glosario del panel (`glossary.data.test.ts` falla si faltan);
  - `docs/README.md` y `docs/schema-reference.md` para `favorite`, `legal_document`, `waitlist_entry` y `trial_stage_settings`.
- **Tutorial (ADR 0012):** WP0, WP2, WP3 y WP5 cambian textos o vistas que el tutorial reusa. Correr `tutorial-script.test.ts` en cada PR.
- **Claves del outbox:** en WP3, cualquier evento nuevo lleva clave nueva. Nunca reescribir `packagedKey`.
- **Glosario de dominio:** `CONTEXT.md` ya tiene los términos de esta sesión. Si la implementación obliga a cambiar uno, se actualiza en el mismo PR.

## 11. Pruebas y validación

- **Tests a agregar o actualizar:** los de cada tarea en §8. Además:
  - `src/server/services/checkout/checkout.payment-switch.test.ts`: reuso sin vencimiento e intento nuevo después de un rechazo.
  - Un test de `listOriginalDemand` con `completedAt` anterior a la liquidación.
  - `tracking-display.test.ts` con las 8 etapas.
- **Comandos:** `pnpm test`, `pnpm typecheck`, `pnpm check` y `pnpm build`. E2E: `pnpm test:e2e` con `smoke`, `catalog-product-card`, `product-card-grid`, `home-offer-quantity`, `home-combo` y `checkout-en-tu-pedido`.
- **Pruebas manuales y riesgos de regresión:**
  - Pago con Mercado Pago sin cambios: retorno, conciliación e idempotencia.
  - "Volver a editar el pedido" con transferencia informada sigue bloqueado.
  - Repetir pedido.
  - Panel en 1280 px.
  - Tienda en 375 px.
- **Criterio de éxito:** todo en verde, y la recorrida manual de WP1 (§7) completa en una base local.

## 12. Lanzamiento, migración y vuelta atrás

1. **Ya mismo, sin esperar código (Flavio):** cargar 10 en Pagos → Pago externo → "Descuento por transferencia (%)". El cálculo ya existe, así que los carritos nuevos ven $ 42.570.
2. **Al desplegar WP1 (Flavio):**
   - Cargar los datos bancarios reales (titular, banco, CBU, alias, CUIT) y borrar el texto de prueba de "Instrucciones".
   - Rechazar el comprobante del #226 con "El monto no coincide", como caso de re-test.
3. **Al desplegar WP2 (Flavio):**
   - Crear las marcas LIV, Entre Nuts y Kuati.
   - Asignar LIV a los aceites 122, 123 y 124.
   - Renombrar "Pasta de maní Entre Nuts 370 g" a "Pasta de maní 370 g" con la marca Entre Nuts.
   - Renombrar "Granola Kuati tradicional" a "Granola tradicional" con la marca Kuati.
   - Subir la imagen del aceite cuando esté.
4. **WP5:** la migración publica la versión 1 (Anexo A) en el mismo deploy que quita `checkout-terms.ts`.
5. **WP6:** se despliega con la etapa apagada. Flavio la prende desde "Primera etapa" cuando decida arrancar.
6. **Vuelta atrás:**
   - Cada paquete se revierte con su PR.
   - Las migraciones son aditivas: revertir el código deja tablas sin uso, sin pérdida.
   - Si WP5 se revierte, el checkout vuelve a la constante. Hacerlo solo junto con el revert del código.
   - Si WP1 se revierte, los intentos sin `expiresAt` siguen pagables. Es lo esperado.
7. **Después de cada deploy:** mirar en Pagos que los intentos `external` nuevos traigan el descuento, y en Operaciones que la ventana sugerida coincida con el cierre.

## 13. Documentación

- `docs/README.md`: índice de ADRs (0016 agregado), la fila de 0009 ya cita `/terminos` y las tablas nuevas.
- `docs/schema-reference.md`: modelos nuevos.
- `docs/plans/customer-vocabulary-pedido.md`: una línea al principio, «Revertido por `qa-2026-12-recorrido-compra.md` (WP0)».
- **CONTEXT.md:** actualizado en esta sesión.
  - Términos nuevos: *Transfer time*, *Order number*, *Trial stage*, *Waitlist entry* y *Purchase enablement*.
  - Términos editados:
    - *External payment*: sin vencimiento; el rechazo no da por fallido el pedido.
    - *Weekly closing*: las pantallas lo muestran o lo proponen.
    - *Cart*: "Carrito".
    - *Mini-cart*: no se abre al agregar.
    - *Checkout*: "Tu carrito".
    - *Journey stage* y *Order journey*: 8 etapas.
    - *Legal document* y *Terms acceptance*: marcadores y texto resuelto.
- **ADRs:**
  - Nuevo: `docs/adr/0016-transfer-time-is-the-payment-time-of-an-external-payment.md`.
  - Enmendado: `docs/adr/0009-legal-documents-are-database-owned.md` (marcadores, 2026-12-11).

## 14. Riesgos y trade-offs

| Riesgo | Por qué importa | Probabilidad | Impacto | Mitigación |
| --- | --- | --- | --- | --- |
| Pedidos esperando transferencia para siempre | Sin vencimiento, un pedido abandonado congela su carrito y queda con precios viejos | Media | Bajo | Hoy ya pasaba con el vencimiento (nada cancelaba el pedido). El cliente puede "Volver a editar el pedido". Si molesta, se agrega cancelación por el admin. |
| Fecha de transferencia mal cargada | Un error de tipeo mueve un pedido de semana | Baja | Medio | Precarga con la hora informada, aviso si es anterior a la creación, fecha futura rechazada, auditoría con la hora real del clic |
| Botón de arrepentimiento | La venta online en Argentina suele exigirlo y los términos ya no lo prometen | Media | Alto (legal) | Fuera de alcance. Confirmarlo con quien revise lo legal antes de abrir la etapa. |
| Persona habilitada que entra con otro correo | No puede comprar y no entiende por qué | Media | Bajo | El aviso del carrito dice con qué correo ingresó. El admin corrige el correo del anotado. |
| Promoción de paquete sin evento | Un pedido de un solo cliente no llega a "Listo para entregar" | Alta si no se corrige | Medio | T3.1 publica el evento con clave nueva |

## 15. Preguntas abiertas

- **Bloqueantes:**
  - **Texto de los términos (Anexo A).** Flavio lo revisa antes de ejecutar WP5. Default: el anexo tal como está.
  - **Documento de textos para WP7.** Flavio comparte el enlace o el texto. Sin él, WP7 no arranca. No bloquea WP0–WP6.
- **No bloqueantes (se resuelven durante la ejecución):**
  - **Correo de contacto.** Los términos de #126 usan `cocotdf.dev@gmail.com` y el pie, `contacto@coco.app` (`home-content.ts:172`). Default: los términos usan el de #126 y el pie no se toca hasta que Flavio confirme.
  - **Lugar y horario del retiro en depósito para la etapa 7.** Default: lo mismo que hoy muestra la página del pedido para ese modo.
  - **Límite de frecuencia del formulario público.** Default: el mismo de la solicitud de proveedor.
- **Mejoras opcionales:**
  - Mostrar en Mis pedidos «Términos aceptados: versión del 11/12/2026» con enlace.
  - Cuando exista #105, cambiar el detalle de la etapa 7 por «Elegí cómo y cuándo recibirlo».

## 16. Definición de hecho

- [ ] Ningún texto al cliente dice "sumar" ni llama "pedido" a lo que se está armando.
- [ ] Un carrito nuevo por transferencia muestra $ 42.570 sobre $ 47.300, y ese es el monto de "Datos para transferir" y del pago en el panel.
- [ ] El cliente ve "Pedido #226 · Seguí tu pedido desde acá" y la referencia COCO-226. No ve `ORD-…` ni `user_transaction:`.
- [ ] La pantalla de transferencia dice "antes del miércoles 09/12 a las 12" y permite informar el comprobante en cualquier momento.
- [ ] "Transferencias por verificar" lista las informadas, la barra lateral muestra el contador, y confirmar con fecha del martes hace que la demanda entre en la operación con ventana hasta el miércoles.
- [ ] Rechazar deja el pedido esperando el pago, el cliente ve el motivo y puede informar otra transferencia o pagar con Mercado Pago.
- [ ] La ficha de carrito muestra arriba el pedido vigente, y los ítems con nombre. No muestra JSON sin desplegar.
- [ ] Agregar desde la tarjeta, la ficha o los similares no abre el panel lateral. El contador del encabezado y el aviso confirman.
- [ ] Favoritos: el corazón sobre la foto guarda, y `/favorites` lista y permite agregar.
- [ ] La marca se ve arriba del nombre en tarjeta, ficha, carrito y Mis pedidos.
- [ ] El seguimiento tiene 8 etapas con su detalle, y en 375 px se ve vertical.
- [ ] `/terminos` muestra la versión 1 sin "TEXTO DE PRUEBA", el pie la enlaza, y el pedido guarda el texto resuelto y la versión.
- [ ] Con la etapa de prueba activa, alguien no habilitado no puede confirmar (servidor y UI), y la ventana de inscripción respeta sus reglas.
- [ ] `pnpm test`, `pnpm typecheck`, `pnpm check`, `pnpm build` y las specs e2e listadas en verde.
- [ ] Tablero de QA actualizado según T9.1.

## 17. Instrucciones para el agente ejecutor

- **Leer primero:**
  - este plan;
  - `CONTEXT.md` (secciones *Fulfillment and operations* → pagos, *Catalog and cart*, *Trial stage*, *Legal and site content*);
  - ADRs 0009 (con su enmienda), 0010, 0011, 0012, 0013, 0015 y 0016;
  - `docs/plans/customer-vocabulary-pedido.md`, para invertirlo.
- **Respetar las decisiones del §2.** No cambiar lo listado en "No hay que romper" (§3).
- **Verificar antes de modificar:**
  - qué lee `failureCode === "external_rejected"`;
  - que la `metadata` de `package.cartItem.packaged` distingue el tramo;
  - quién lee `expiresAt` de intentos `external`;
  - que `getNextClosing` cubre el instante exacto del cierre como cerrado (CONTEXT: *Weekly closing*).
- **Ejecutar los paquetes en el orden del §5**, una rama y un PR cada uno, respetando las dependencias de cada tarea.
- **Implementar al nivel indicado,** sin re-arquitecturar. Ante una pregunta bloqueante sin resolver, frenar y preguntarle a Flavio. Ante un hueco no bloqueante, seguir con el default y anotarlo en el PR.
- **Nunca** migrar, sembrar ni actualizar el tablero en la base compartida sin OK explícito de Flavio.

---

## Anexo A — Términos y condiciones, versión 1 (para revisar)

Base: el texto de #126. Hay tres tipos de cambios:
- **Marcadores**: `{cierre}`, `{plazo_entrega}` y `{descuento_transferencia}`.
- **Flujo actual**: los puntos 5, 6, 8 y 9 describen lo que pasa hoy, sin funciones que no existen.
- **Datos de la primera etapa**: el punto 10 suma su uso.

Cada cambio respecto de #126 está marcado con ▸ al final del párrafo; la marca no forma parte del texto.

```markdown
# Términos y condiciones del pedido

CoCo está en etapa de prueba, con un grupo reducido de personas. Estas condiciones pueden cambiar; si cambian, te avisamos antes de tu próximo pedido.

**Quién vende.** Notus, CUIT en trámite, Ushuaia, Tierra del Fuego. Contacto: cocotdf.dev@gmail.com.

1. **Qué comprás.** Al confirmar el pedido comprás los productos del resumen, en las cantidades y a los precios que figuran ahí. El precio queda fijo en ese momento, aunque la lista se actualice después. Las imágenes de los productos son ilustrativas.
2. **Cómo funciona la compra.** CoCo junta tu pedido con los de otros vecinos de Ushuaia y hace una sola compra a proveedores mayoristas. Cuando la mercadería llega, la fraccionamos y la envasamos en Ushuaia según lo que pidió cada persona. Los pedidos cierran {cierre}, hora de Argentina. Lo que confirmes y pagues antes de ese momento entra en la compra de esa semana; lo que llegue después, en la de la semana siguiente. La mercadería tarda {plazo_entrega} en llegar desde el cierre. Es un plazo estimado, porque depende del transporte desde Buenos Aires.
3. **Envasado.** Cada paquete lleva una etiqueta con el producto, el peso, la fecha de envasado y la fecha de vencimiento del producto. Los productos que no se fraccionan, como el aceite o la pasta de maní, te llegan en su envase original.
4. **Pago.** Pagás al confirmar el pedido, con Mercado Pago o por transferencia. Los precios publicados son con Mercado Pago. Por transferencia tenés un {descuento_transferencia} de descuento sobre el total de los productos; el descuento no se aplica al envío, y el monto se redondea al peso entero a tu favor. Con Mercado Pago, el pago se acredita cuando Mercado Pago lo aprueba. Con transferencia, cuando verificamos el comprobante; para el cierre cuenta la fecha y hora en que hiciste la transferencia, no la de nuestra verificación. Si elegís transferencia y después pagás con Mercado Pago, el descuento no se aplica.
5. **Si falta mercadería.** Si el proveedor entrega menos de lo pedido, te avisamos en el seguimiento del pedido y te escribimos para que elijas: pasar lo que falta a la compra siguiente o que te devolvamos lo que pagaste por eso. La devolución se hace por el mismo medio de pago, dentro de las 48 horas hábiles desde que nos contestás. Si pagaste por transferencia, se devuelve con el mismo descuento. Nunca pagás por algo que no recibís. ▸
6. **Entrega.** La forma de entrega la elegís al confirmar el pedido: ▸
   - Retiro en el punto de retiro, en la dirección y el horario que te informamos.
   - Envío a domicilio: lo hace un servicio de mensajería de la ciudad y el costo lo pagás vos.

   Cuando tu pedido está listo, te avisamos para coordinar la entrega. Si necesitás cambiar la forma de entrega, escribinos antes de que el pedido salga. Tenés una semana desde que el pedido está listo para retirarlo o recibirlo; si no, queda para las entregas del ciclo siguiente. ▸
7. **Revisión al recibir.** Revisá tu pedido cuando lo recibas. Si falta algo, un paquete llegó abierto o un producto llegó en mal estado, escribinos dentro de las 48 horas a cocotdf.dev@gmail.com, con fotos.
8. **Arrepentimiento.** Podés arrepentirte de la compra dentro de los 10 días corridos desde que recibís el pedido, según la Ley 24.240 de Defensa del Consumidor, escribiendo a cocotdf.dev@gmail.com. Por tratarse de alimentos, solo se aceptan productos cerrados, en el envase en que los entregamos. Te devolvemos el dinero por el mismo medio de pago, y los gastos de devolución corren por nuestra cuenta. ▸
9. **Demoras.** Si hay demoras del proveedor o del transporte, te avisamos en el seguimiento del pedido. Si tu pedido no está listo para entregar a los 20 días corridos del cierre, podés pedirnos que lo cancelemos escribiendo a cocotdf.dev@gmail.com, y te devolvemos lo que pagaste. ▸
10. **Tus datos.** Usamos tus datos solo para gestionar tu pedido, el pago, la entrega y los avisos que elegiste y, si te anotaste para la primera etapa, para avisarte cuándo podés comprar, según la Ley 25.326 de Protección de Datos Personales. Podés pedir verlos, corregirlos o borrarlos escribiendo a cocotdf.dev@gmail.com. ▸
11. **Jurisdicción.** Estos términos se rigen por las leyes de la República Argentina. Ante un conflicto, es competente la justicia del domicilio de quien compra.
```

**Qué cambió respecto de #126 y por qué:**

| Punto | #126 | Versión 1 | Motivo |
| --- | --- | --- | --- |
| 2 | "los miércoles a las 12 del mediodía", "entre 7 y 10 días" | `{cierre}`, `{plazo_entrega}` | #133: un solo lugar |
| 4 | "10 %"; "para el cierre del miércoles cuenta la hora…" | `{descuento_transferencia}`; "para el cierre cuenta la fecha y hora…" | #133; ADR 0016 lo hace cierto |
| 5 | "te avisamos en el seguimiento del pedido y elegís" | "…y te escribimos para que elijas"; "desde que nos contestás" | El cliente no elige en la plataforma |
| 6 | "en Mis pedidos, elegís cómo recibirlo"; día dentro de 7 días y franja horaria | "La forma de entrega la elegís al confirmar"; "te avisamos para coordinar" | ADR 0011 sigue vigente; #105 fuera |
| 6 | "Tenés una semana…" | Se mantiene | Es una política que el equipo aplica a mano; #128 la automatizaría. **Sacarla si no se va a aplicar.** |
| 8 | "con el botón de arrepentimiento o escribiendo" | "escribiendo" | No hay botón (ver §14) |
| 9 | "con la nueva fecha estimada"; "podés cancelarlo" | "te avisamos en el seguimiento"; "podés pedirnos que lo cancelemos" | No hay fecha estimada nueva ni acción de cancelar |
| 10 | — | Suma el uso para la primera etapa | WP6 junta nombre, correo y WhatsApp |
