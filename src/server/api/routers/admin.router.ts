import { createTRPCRouter } from "~/server/api/trpc";
import { addressRouter } from "./admin/address.router";
import { brandRouter } from "./admin/brand.router";
import { carrierRouter } from "./admin/carrier.router";
import { carrierOrderRouter } from "./admin/carrier-order.router";
import { cartTraceabilityRouter } from "./admin/cart-traceability.router";
import { categoryRouter } from "./admin/category.router";
import { comboRouter } from "./admin/combo.router";
import { destinationRouter } from "./admin/destination.router";
import { glossaryProposalRouter } from "./admin/glossary-proposal.router";
import { homeOffersRouter } from "./admin/home-offers.router";
import { legalDocumentRouter } from "./admin/legal-document.router";
import { lotRouter } from "./admin/lot.router";
import { notificationRouter } from "./admin/notification.router";
import { operationRouter } from "./admin/operation.router";
import { operationBoardRouter } from "./admin/operation-board.router";
import { operationsCartRouter } from "./admin/operations-cart.router";
import { packageRouter } from "./admin/package.router";
import { paymentRouter } from "./admin/payment.router";
import { pickupPointRouter } from "./admin/pickup-point.router";
import { productRouter } from "./admin/product.router";
import { productClientTermsRouter } from "./admin/product-client-terms.router";
import { productLocalConstraintsRouter } from "./admin/product-local-constraints.router";
import { productSupplierTermsRouter } from "./admin/product-supplier-terms.router";
import { qaTicketRouter } from "./admin/qa-ticket.router";
import { rollOverRouter } from "./admin/roll-over.router";
import { shipmentRouter } from "./admin/shipment.router";
import { supplierRouter } from "./admin/supplier.router";
import { supplierApplicationRouter } from "./admin/supplier-application.router";
import { supplierOrderRouter } from "./admin/supplier-order.router";
import { adminTrackingRouter } from "./admin/tracking.router";
import { userRouter } from "./admin/user.router";
import { userOrderRouter } from "./admin/user-order.router";
import { waitlistAdminRouter } from "./admin/waitlist.router";
import { weeklyClosingRouter } from "./admin/weekly-closing.router";

export const adminRouter = createTRPCRouter({
	address: addressRouter,
	brand: brandRouter,
	carrier: carrierRouter,
	carrierOrder: carrierOrderRouter,
	cartTraceability: cartTraceabilityRouter,
	category: categoryRouter,
	combo: comboRouter,
	destination: destinationRouter,
	glossaryProposal: glossaryProposalRouter,
	homeOffers: homeOffersRouter,
	lot: lotRouter,
	notification: notificationRouter,
	operation: operationRouter,
	operationBoard: operationBoardRouter,
	operationsCart: operationsCartRouter,
	package: packageRouter,
	payment: paymentRouter,
	pickupPoint: pickupPointRouter,
	product: productRouter,
	productClientTerms: productClientTermsRouter,
	productLocalConstraints: productLocalConstraintsRouter,
	productSupplierTerms: productSupplierTermsRouter,
	qaTicket: qaTicketRouter,
	rollOver: rollOverRouter,
	shipment: shipmentRouter,
	supplier: supplierRouter,
	supplierApplication: supplierApplicationRouter,
	supplierOrder: supplierOrderRouter,
	tracking: adminTrackingRouter,
	user: userRouter,
	userOrder: userOrderRouter,
	legalDocument: legalDocumentRouter,
	weeklyClosing: weeklyClosingRouter,
	waitlist: waitlistAdminRouter,
});
