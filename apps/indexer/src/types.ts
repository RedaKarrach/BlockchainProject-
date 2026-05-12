export type IndexedEvent = {
  id: string;
  type: string;
  orderId: string;
  txHash: string;
  blockNumber: number;
  logIndex: number;
  contract: string;
  payload: Record<string, string>;
  createdAt: Date;
};
