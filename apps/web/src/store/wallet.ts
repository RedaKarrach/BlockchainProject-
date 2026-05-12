import { create } from "zustand";

type WalletState = {
  address?: string;
  chainId?: string;
  isConnecting: boolean;
  connect: () => Promise<void>;
  disconnect: () => void;
  initialize: () => void;
};

export const useWalletStore = create<WalletState>((set) => ({
  address: undefined,
  chainId: undefined,
  isConnecting: false,
  initialize: () => {
    if (typeof window === "undefined") return;
    const ethereum = (window as unknown as { ethereum?: { request: (args: { method: string }) => Promise<string[]>; on?: (event: string, cb: (val: string[]) => void) => void } })
      .ethereum;
    if (!ethereum) return;

    ethereum.request({ method: "eth_accounts" }).then((accounts) => {
      set({ address: accounts[0] });
    });
    ethereum.request({ method: "eth_chainId" }).then((chainId) => {
      set({ chainId });
    });

    ethereum.on?.("accountsChanged", (accounts) => {
      set({ address: accounts[0] });
    });
    ethereum.on?.("chainChanged", (chainId) => {
      set({ chainId });
    });
  },
  connect: async () => {
    if (typeof window === "undefined") return;
    const ethereum = (window as unknown as { ethereum?: { request: (args: { method: string }) => Promise<string[]> } })
      .ethereum;
    if (!ethereum) return;

    set({ isConnecting: true });
    try {
      const accounts = await ethereum.request({ method: "eth_requestAccounts" });
      const chainId = await (window as unknown as { ethereum?: { request: (args: { method: string }) => Promise<string> } })
        .ethereum?.request({ method: "eth_chainId" });
      set({ address: accounts[0], chainId, isConnecting: false });
    } catch {
      set({ isConnecting: false });
    }
  },
  disconnect: () => set({ address: undefined, chainId: undefined })
}));
