"use client";

import { useTxStore } from "@/store/tx";
import { shortAddress } from "@/lib/wallet";

export function TxHistory() {
  const records = useTxStore((state) => state.records);

  return (
    <div className="rounded-3xl border border-ink/10 bg-white/80 p-6">
      <p className="text-xs uppercase tracking-[0.2em] text-ink/50">Transaction history</p>
      <div className="mt-6 space-y-4">
        {records.length === 0 ? (
          <p className="text-sm text-ink/60">No on-chain activity yet.</p>
        ) : (
          records.map((record) => (
            <div key={record.hash} className="rounded-2xl border border-ink/10 bg-white/90 p-4">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-ink">{record.title}</p>
                <span className="text-xs text-ink/50 capitalize">{record.status}</span>
              </div>
              <p className="mt-2 text-xs text-ink/60">{record.hash}</p>
              <div className="mt-3 flex items-center justify-between text-xs text-ink/50">
                <span>From {shortAddress(record.from)}</span>
                <span>Gas {record.gasUsed ?? "-"}</span>
              </div>
              <div className="mt-2 flex items-center justify-between text-xs text-ink/50">
                <span>Block {record.blockNumber ?? "-"}</span>
                <span>Confirmations {record.confirmations ?? "-"}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
