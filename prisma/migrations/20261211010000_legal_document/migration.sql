-- Additive: legal documents (ADR 0009) and the version each order accepted.
-- Orders confirmed before this keep their termsSnapshot and a null termsDocumentId.
-- CreateEnum
CREATE TYPE "LegalDocumentKind" AS ENUM ('terms', 'privacy', 'returns');

-- AlterTable
ALTER TABLE "user_order" ADD COLUMN     "termsDocumentId" INTEGER;

-- CreateTable
CREATE TABLE "legal_document" (
    "id" SERIAL NOT NULL,
    "kind" "LegalDocumentKind" NOT NULL,
    "version" INTEGER NOT NULL,
    "body" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT false,
    "publishedAt" TIMESTAMP(3),
    "createdById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "legal_document_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "legal_document_createdById_idx" ON "legal_document"("createdById");

-- CreateIndex
CREATE UNIQUE INDEX "legal_document_kind_version_key" ON "legal_document"("kind", "version");

-- CreateIndex
CREATE INDEX "user_order_termsDocumentId_idx" ON "user_order"("termsDocumentId");

-- AddForeignKey
ALTER TABLE "user_order" ADD CONSTRAINT "user_order_termsDocumentId_fkey" FOREIGN KEY ("termsDocumentId") REFERENCES "legal_document"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "legal_document" ADD CONSTRAINT "legal_document_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- At most one active version per kind; Prisma cannot declare a partial index.
CREATE UNIQUE INDEX "legal_document_one_active_per_kind" ON "legal_document"("kind") WHERE "active";

-- Version 1 of the terms (QA #126 adjusted to the current flow, approved 2026-12-11).
-- Placeholders resolve from the weekly closing and the transfer discount when shown.
INSERT INTO "legal_document" ("kind", "version", "body", "active", "publishedAt", "updatedAt")
VALUES ('terms', 1, $terms_v1$# Términos y condiciones del pedido

CoCo está en etapa de prueba, con un grupo reducido de personas. Estas condiciones pueden cambiar; si cambian, te avisamos antes de tu próximo pedido.

**Quién vende.** Notus, CUIT en trámite, Ushuaia, Tierra del Fuego. Contacto: cocotdf.dev@gmail.com.

1. **Qué comprás.** Al confirmar el pedido comprás los productos del resumen, en las cantidades y a los precios que figuran ahí. El precio queda fijo en ese momento, aunque la lista se actualice después. Las imágenes de los productos son ilustrativas.
2. **Cómo funciona la compra.** CoCo junta tu pedido con los de otros vecinos de Ushuaia y hace una sola compra a proveedores mayoristas. Cuando la mercadería llega, la fraccionamos y la envasamos en Ushuaia según lo que pidió cada persona. Los pedidos cierran {cierre}, hora de Argentina. Lo que confirmes y pagues antes de ese momento entra en la compra de esa semana; lo que llegue después, en la de la semana siguiente. La mercadería tarda {plazo_entrega} en llegar desde el cierre. Es un plazo estimado, porque depende del transporte desde Buenos Aires.
3. **Envasado.** Cada paquete lleva una etiqueta con el producto, el peso, la fecha de envasado y la fecha de vencimiento del producto. Los productos que no se fraccionan, como el aceite o la pasta de maní, te llegan en su envase original.
4. **Pago.** Pagás al confirmar el pedido, con Mercado Pago o por transferencia. Los precios publicados son con Mercado Pago. Por transferencia tenés un {descuento_transferencia} de descuento sobre el total de los productos; el descuento no se aplica al envío, y el monto se redondea al peso entero a tu favor. Con Mercado Pago, el pago se acredita cuando Mercado Pago lo aprueba. Con transferencia, cuando verificamos el comprobante; para el cierre cuenta la fecha y hora en que hiciste la transferencia, no la de nuestra verificación. Si elegís transferencia y después pagás con Mercado Pago, el descuento no se aplica.
5. **Si falta mercadería.** Si el proveedor entrega menos de lo pedido, te avisamos en el seguimiento del pedido y te escribimos para que elijas: pasar lo que falta a la compra siguiente o que te devolvamos lo que pagaste por eso. La devolución se hace por el mismo medio de pago, dentro de las 48 horas hábiles desde que nos contestás. Si pagaste por transferencia, se devuelve con el mismo descuento. Nunca pagás por algo que no recibís.
6. **Entrega.** La forma de entrega la elegís al confirmar el pedido:
   - Retiro en el punto de retiro, en la dirección y el horario que te informamos.
   - Envío a domicilio: lo hace un servicio de mensajería de la ciudad y el costo lo pagás vos.

   Cuando tu pedido está listo, te avisamos para coordinar la entrega. Si necesitás cambiar la forma de entrega, escribinos antes de que el pedido salga. Tenés una semana desde que el pedido está listo para retirarlo o recibirlo; si no, queda para las entregas del ciclo siguiente.
7. **Revisión al recibir.** Revisá tu pedido cuando lo recibas. Si falta algo, un paquete llegó abierto o un producto llegó en mal estado, escribinos dentro de las 48 horas a cocotdf.dev@gmail.com, con fotos.
8. **Arrepentimiento.** Podés arrepentirte de la compra dentro de los 10 días corridos desde que recibís el pedido, según la Ley 24.240 de Defensa del Consumidor, escribiendo a cocotdf.dev@gmail.com. Por tratarse de alimentos, solo se aceptan productos cerrados, en el envase en que los entregamos. Te devolvemos el dinero por el mismo medio de pago, y los gastos de devolución corren por nuestra cuenta.
9. **Demoras.** Si hay demoras del proveedor o del transporte, te avisamos en el seguimiento del pedido. Si tu pedido no está listo para entregar a los 20 días corridos del cierre, podés pedirnos que lo cancelemos escribiendo a cocotdf.dev@gmail.com, y te devolvemos lo que pagaste.
10. **Tus datos.** Usamos tus datos solo para gestionar tu pedido, el pago, la entrega y los avisos que elegiste y, si te anotaste para la primera etapa, para avisarte cuándo podés comprar, según la Ley 25.326 de Protección de Datos Personales. Podés pedir verlos, corregirlos o borrarlos escribiendo a cocotdf.dev@gmail.com.
11. **Jurisdicción.** Estos términos se rigen por las leyes de la República Argentina. Ante un conflicto, es competente la justicia del domicilio de quien compra.
$terms_v1$, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);
