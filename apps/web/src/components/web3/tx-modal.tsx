"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Button } from "@/components/ui/button";

export function TxModal({
  isOpen,
  title,
  hash,
  status,
  gasUsed,
  confirmations,
  errorMessage,
  onClose
}: {
  isOpen: boolean;
  title: string;
  hash?: string;
  status: "pending" | "confirmed" | "failed";
  gasUsed?: string;
  confirmations?: number;
  errorMessage?: string;
  onClose: () => void;
}) {
  return (
    <AnimatePresence>
      {isOpen ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/30 backdrop-blur"
        >
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 20, opacity: 0 }}
            className="w-full max-w-md rounded-3xl border border-ink/10 bg-white/90 p-6 shadow-glass"
          >
            <p className="text-xs uppercase tracking-[0.2em] text-ink/50">Transaction</p>
            <h3 className="mt-3 text-xl font-semibold text-ink">{title}</h3>
            <div className="mt-4 space-y-2 text-sm text-ink/70">
              <div className="flex justify-between">
                <span>Status</span>
                <span className="capitalize">{status}</span>
              </div>
              {errorMessage ? (
                <div className="rounded-2xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                  {errorMessage}
                </div>
              ) : null}
              <div className="flex justify-between">
                <span>Hash</span>
                <span className="text-xs text-ink/50">{hash ?? "-"}</span>
              </div>
              <div className="flex justify-between">
                <span>Gas used</span>
                <span>{gasUsed ?? "-"}</span>
              </div>
              <div className="flex justify-between">
                <span>Confirmations</span>
                <span>{confirmations ?? "-"}</span>
              </div>
            </div>
            <Button className="mt-6 w-full" onClick={onClose}>
              Close
            </Button>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
