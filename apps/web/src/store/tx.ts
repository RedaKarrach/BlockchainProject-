import { create } from "zustand";

export type TxStatus = "pending" | "confirmed" | "failed";

export type TxRecord = {
  hash: string;
  title: string;
  status: TxStatus;
  from?: string;
  gasUsed?: string;
  blockNumber?: number;
  confirmations?: number;
  createdAt: number;
};

type TxStore = {
  records: TxRecord[];
  addTx: (tx: TxRecord) => void;
  updateTx: (hash: string, updates: Partial<TxRecord>) => void;
};

export const useTxStore = create<TxStore>((set) => ({
  records: [],
  addTx: (tx) => set((state) => ({ records: [tx, ...state.records].slice(0, 20) })),
  updateTx: (hash, updates) =>
    set((state) => ({
      records: state.records.map((record) => (record.hash === hash ? { ...record, ...updates } : record))
    }))
}));
