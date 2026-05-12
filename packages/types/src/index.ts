export type OrderStatus = "draft" | "escrow_pending" | "in_fulfillment" | "delivered" | "disputed" | "released";

export type OrderSummary = {
  id: string;
  status: OrderStatus;
  total: string;
  txHash?: string;
};

export type WalletAuthPayload = {
  address: string;
  token: string;
};

export type AuditEvent = {
  id: string;
  type:
    | "EscrowCreated"
    | "PaymentDeposited"
    | "ShipmentMarked"
    | "DeliveryConfirmed"
    | "DisputeOpened"
    | "DisputeResolved"
    | "AutoReleased"
    | "Refunded"
    | "FundsReleased"
    | "OrderEventRecorded"
    | "BuyerVerified"
    | "ReviewSubmitted";
  orderId: string;
  txHash: string;
  blockNumber: number;
};

export type EscrowStatusResponse = {
  orderId: string;
  status: OrderStatus;
  escrowTx: string;
};

export type ReviewStatusResponse = {
  orderId: string;
  reviewHash: string;
  verified: boolean;
};
