"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { GlassPanel } from "@/components/ui/glass-panel";
import { TxModal } from "@/components/web3/tx-modal";
import { useTxStore } from "@/store/tx";
import { buildOrderId, ensureCorrectNetwork, getBrowserProvider, getEscrowContract, getSigner } from "@/lib/web3";
import { parseEther } from "ethers";
import { useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { getProductById } from "@/lib/products";
import { fetchJson } from "@/lib/api";

const timeline = [
  { label: "Order Created", detail: "Escrow initialized", time: "2m ago" },
  { label: "Fulfillment", detail: "Carrier handoff recorded", time: "1m ago" },
  { label: "Delivery", detail: "Pending buyer confirmation", time: "In progress" }
];

export default function ProductDetailPage() {
  const params = useParams<{ id?: string }>();
  const productId = params?.id ?? "escrow-001";
  const product = useMemo(() => getProductById(productId), [productId]);
  const [txOpen, setTxOpen] = useState(false);
  const [txTitle, setTxTitle] = useState("Escrow reservation");
  const [txHash, setTxHash] = useState<string | undefined>();
  const [txStatus, setTxStatus] = useState<"pending" | "confirmed" | "failed">("pending");
  const [txGas, setTxGas] = useState<string | undefined>();
  const [txConfirmations, setTxConfirmations] = useState<number | undefined>();
  const [txError, setTxError] = useState<string | undefined>();
  const [escrowState, setEscrowState] = useState("Pending");
  const addTx = useTxStore((state) => state.addTx);
  const updateTx = useTxStore((state) => state.updateTx);

  const stateLabel = (state: number | bigint) => {
    const map = ["Pending", "Funded", "Shipped", "Delivered", "Disputed", "Released", "Refunded"];
    const index = Number(state);
    return map[index] ?? "Unknown";
  };

  const handleReserve = async () => {
    if (!product) {
      setTxTitle("Product not found");
      setTxStatus("failed");
      setTxError("This product is unavailable. Please go back and try another item.");
      setTxOpen(true);
      return;
    }

    const seller = process.env.NEXT_PUBLIC_SELLER_WALLET ?? "";
    if (!seller) {
      setTxTitle("Missing seller wallet");
      setTxStatus("failed");
      setTxError("Seller wallet is missing in the environment configuration.");
      setTxOpen(true);
      return;
    }

    try {
      setTxError(undefined);
      const provider = await getBrowserProvider();
      if (!provider) {
        setTxTitle("Wallet not found");
        setTxStatus("failed");
        setTxError("Please install or unlock a Web3 wallet (e.g. MetaMask) to continue.");
        setTxOpen(true);
        return;
      }

      const expectedChainId = Number(process.env.NEXT_PUBLIC_CHAIN_ID ?? "");
      const network = await provider.getNetwork();
      if (expectedChainId && Number(network.chainId) !== expectedChainId) {
        try {
          await ensureCorrectNetwork(expectedChainId);
        } catch (error) {
          setTxTitle("Wrong network");
          setTxStatus("failed");
          setTxError(
            error instanceof Error
              ? error.message
              : `Switch your wallet to chain ${expectedChainId} to continue.`
          );
          setTxOpen(true);
          return;
        }
      }

      const signer = await getSigner();
      const from = signer ? await signer.getAddress() : undefined;
      const escrow = await getEscrowContract();
      const orderId = buildOrderId(`${product.id}-${Date.now()}`);
      const orderHash = buildOrderId(`hash-${product.id}-${Date.now()}`);
      const amount = parseEther(product.priceEth);

      try {
        await fetchJson("/orders/draft", {
          method: "POST",
          body: JSON.stringify({ productId: product.id, total: `${product.priceEth} ETH` })
        });
      } catch {
        // Optional draft creation; continue even if API is unavailable.
      }

      setTxTitle("Create escrow");
      setTxStatus("pending");
      setTxOpen(true);

      const createTx = await escrow.createEscrow(orderId, seller, amount, orderHash, 48 * 3600);
      setTxHash(createTx.hash);
      addTx({ hash: createTx.hash, title: "Create escrow", status: "pending", from, createdAt: Date.now() });
      const createReceipt = await createTx.wait(1);
      updateTx(createTx.hash, {
        status: "confirmed",
        gasUsed: createReceipt?.gasUsed?.toString(),
        blockNumber: createReceipt?.blockNumber,
        confirmations: createReceipt?.confirmations
      });

      setTxTitle("Deposit payment");
      const depositTx = await escrow.depositPayment(orderId, { value: amount });
      setTxHash(depositTx.hash);
      addTx({ hash: depositTx.hash, title: "Deposit payment", status: "pending", from, createdAt: Date.now() });
      const depositReceipt = await depositTx.wait(1);
      setTxGas(depositReceipt?.gasUsed?.toString());
      setTxConfirmations(depositReceipt?.confirmations);
      setTxStatus("confirmed");
      updateTx(depositTx.hash, {
        status: "confirmed",
        gasUsed: depositReceipt?.gasUsed?.toString(),
        blockNumber: depositReceipt?.blockNumber,
        confirmations: depositReceipt?.confirmations
      });

      const escrowInfo = await escrow.getEscrow(orderId);
      setEscrowState(stateLabel(escrowInfo.state));
    } catch (error) {
      setTxStatus("failed");
      setTxError(error instanceof Error ? error.message : "Transaction failed. Please try again.");
    }
  };

  return (
    <main className="min-h-screen bg-mist">
      <div className="mx-auto max-w-6xl px-6 py-16">
        <motion.header
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]"
        >
          <div>
            <Badge tone="neutral">Product Details</Badge>
            <h1 className="mt-4 text-4xl font-semibold text-ink">{product?.name ?? "Product"}</h1>
            <p className="mt-6 text-lg text-ink/70">
              {product?.description ?? "Secure, verified, and protected with buyer protection."}
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Button onClick={handleReserve} disabled={!product}>Buy with Protection</Button>
              <Button variant="secondary">View Details</Button>
            </div>
            {product ? (
              <div className="mt-10 overflow-hidden rounded-2xl border border-ink/10 bg-white/80">
                <img
                  src={product.image}
                  alt={product.name}
                  className="h-64 w-full object-cover"
                  onError={(e) => {
                    e.currentTarget.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='512'%3E%3Crect fill='%23f0f0f0' width='800' height='512'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-size='28' fill='%23999'%3EProduct Image%3C/text%3E%3C/svg%3E";
                  }}
                />
              </div>
            ) : null}
          </div>
          <GlassPanel>
            <p className="text-sm font-semibold text-ink/70">Price</p>
            <p className="mt-3 text-3xl font-bold text-ink">{product ? `${product.priceEth} ETH` : "-"}</p>
            <div className="mt-6 space-y-4 text-sm">
              <div className="flex justify-between text-ink/70">
                <span>Status</span>
                <span className="font-semibold text-ink">{escrowState}</span>
              </div>
              <div className="flex justify-between text-ink/70">
                <span>Seller Rating</span>
                <span className="font-semibold text-ink">98.4%</span>
              </div>
              <div className="flex justify-between text-ink/70">
                <span>Delivery Time</span>
                <span className="font-semibold text-ink">2-5 days</span>
              </div>
              <div className="flex justify-between text-ink/70">
                <span>In Stock</span>
                <span className="font-semibold text-ink">Yes</span>
              </div>
            </div>
          </GlassPanel>
        </motion.header>

        <section className="mt-16 grid gap-8 lg:grid-cols-[1fr_1fr]">
          <GlassPanel>
            <h2 className="text-lg font-semibold text-ink">How it works</h2>
            <div className="mt-6 space-y-4">
              {timeline.map((item) => (
                <div key={item.label} className="flex items-start gap-4 rounded-xl border border-ink/10 bg-white/90 p-4">
                  <div className="h-8 w-8 rounded-full bg-glow/20 flex items-center justify-center flex-shrink-0 text-xs font-bold text-ink">
                    {timeline.indexOf(item) + 1}
                  </div>
                  <div>
                    <p className="font-semibold text-ink">{item.label}</p>
                    <p className="text-sm text-ink/60">{item.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </GlassPanel>
          <GlassPanel>
            <h2 className="text-lg font-semibold text-ink">Your protection</h2>
            <p className="mt-3 text-sm text-ink/60">
              We protect both buyer and seller with secure escrow. Your money stays safe until you're happy with the delivery.
            </p>
            <div className="mt-6 space-y-3">
              {[
                "Money held in escrow",
                "Verified seller",
                "Fast delivery",
                "Easy returns",
                "Protection guaranteed"
              ].map((item) => (
                <div key={item} className="flex items-center gap-3 text-sm">
                  <div className="h-1.5 w-1.5 rounded-full bg-glow" />
                  <span className="text-ink/70">{item}</span>
                </div>
              ))}
            </div>
          </GlassPanel>
        </section>

        <section className="mt-16 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <GlassPanel>
            <h2 className="text-lg font-semibold text-ink">Recent activity</h2>
            <div className="mt-6 space-y-3">
              {[
                { title: "Order created", time: "2 min ago" },
                { title: "Payment confirmed", time: "1 min ago" },
                { title: "Preparing to ship", time: "just now" }
              ].map((item) => (
                <div key={item.title} className="flex justify-between items-center text-sm">
                  <span className="text-ink/70">{item.title}</span>
                  <span className="text-ink/50">{item.time}</span>
                </div>
              ))}
            </div>
          </GlassPanel>
          <GlassPanel>
            <p className="text-sm font-semibold text-ink/70">Status</p>
            <p className="mt-3 text-2xl font-bold text-ink">Ready</p>
            <p className="mt-2 text-sm text-ink/60">
              This item is in stock and ready to ship.
            </p>
            <div className="mt-6 grid gap-3 text-sm text-ink/70">
              <div className="flex items-center justify-between">
                <span>Custody handoffs</span>
                <span>3 of 3 verified</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Dispute window</span>
                <span>34 hours remaining</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Arbitration pool</span>
                <span>Multi-sig ready</span>
              </div>
            </div>
          </GlassPanel>
        </section>
        <TxModal
          isOpen={txOpen}
          title={txTitle}
          hash={txHash}
          status={txStatus}
          gasUsed={txGas}
          confirmations={txConfirmations}
          errorMessage={txError}
          onClose={() => setTxOpen(false)}
        />
      </div>
    </main>
  );
}
