import { BrowserProvider, Contract, keccak256, toUtf8Bytes } from "ethers";

const escrowAddress = process.env.NEXT_PUBLIC_CONTRACT_ESCROW ?? "";
const orderTrackerAddress = process.env.NEXT_PUBLIC_CONTRACT_ORDER_TRACKER ?? "";
const reviewRegistryAddress = process.env.NEXT_PUBLIC_CONTRACT_REVIEW_REGISTRY ?? "";

const escrowAbi = [
  "event EscrowCreated(bytes32 indexed orderId, address indexed buyer, address indexed seller, uint256 amount, bytes32 orderHash)",
  "event PaymentDeposited(bytes32 indexed orderId, address indexed buyer, uint256 amount)",
  "event ShipmentMarked(bytes32 indexed orderId, address indexed seller)",
  "event DeliveryConfirmed(bytes32 indexed orderId, address indexed buyer)",
  "event DisputeOpened(bytes32 indexed orderId, address indexed buyer, string reason)",
  "event DisputeResolved(bytes32 indexed orderId, bool releaseToSeller, address indexed resolver)",
  "event AutoReleased(bytes32 indexed orderId, address indexed seller)",
  "event Refunded(bytes32 indexed orderId, address indexed buyer, address indexed resolver)",
  "event FundsReleased(bytes32 indexed orderId, address indexed seller, uint256 amount, address indexed trigger)",
  "function createEscrow(bytes32 orderId, address seller, uint128 amount, bytes32 orderHash, uint64 releaseTimeout)",
  "function depositPayment(bytes32 orderId) payable",
  "function markShipped(bytes32 orderId)",
  "function confirmDelivery(bytes32 orderId)",
  "function openDispute(bytes32 orderId, string reason)",
  "function resolveDispute(bytes32 orderId, bool releaseToSeller)",
  "function autoReleaseAfterTimeout(bytes32 orderId)",
  "function refundBuyer(bytes32 orderId)"
];

const orderTrackerAbi = [
  "event OrderEventRecorded(bytes32 indexed orderId, uint8 state, address indexed actor, uint64 timestamp)",
  "function getTimeline(bytes32 orderId) view returns (tuple(uint8 state, uint64 timestamp, address actor)[] memory)"
];

const reviewRegistryAbi = [
  "event BuyerVerified(bytes32 indexed orderId, address indexed buyer, bytes32 indexed productId)",
  "event ReviewSubmitted(bytes32 indexed orderId, address indexed buyer, bytes32 indexed productId, uint8 rating, bytes32 contentHash)",
  "function verifyBuyer(bytes32 orderId, address buyer, bytes32 productId)",
  "function submitReview(bytes32 orderId, bytes32 productId, uint8 rating, bytes32 contentHash)",
  "function getProductRating(bytes32 productId) view returns (uint256 totalRatings, uint256 count)"
];

export function buildOrderId(input: string) {
  return keccak256(toUtf8Bytes(input));
}

export async function getBrowserProvider() {
  if (typeof window === "undefined") return null;
  const ethereum = (window as unknown as { ethereum?: object }).ethereum;
  if (!ethereum) return null;
  return new BrowserProvider(ethereum);
}

type EthereumProvider = {
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
};

export async function ensureCorrectNetwork(expectedChainId: number) {
  if (typeof window === "undefined") return;
  const ethereum = (window as unknown as { ethereum?: EthereumProvider }).ethereum;
  if (!ethereum) return;

  const chainIdHex = `0x${expectedChainId.toString(16)}`;
  try {
    await ethereum.request({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: chainIdHex }]
    });
  } catch (error) {
    const err = error as { code?: number };
    if (err?.code !== 4902) {
      throw error;
    }

    await ethereum.request({
      method: "wallet_addEthereumChain",
      params: [
        {
          chainId: chainIdHex,
          chainName: "Hardhat Local",
          rpcUrls: ["http://127.0.0.1:8545"],
          nativeCurrency: { name: "ETH", symbol: "ETH", decimals: 18 }
        }
      ]
    });
  }
}

export async function getSigner() {
  const provider = await getBrowserProvider();
  if (!provider) return null;
  await provider.send("eth_requestAccounts", []);
  return provider.getSigner();
}

export async function getEscrowContract() {
  if (!escrowAddress) throw new Error("Missing escrow contract address");
  const signer = await getSigner();
  if (!signer) throw new Error("Wallet not connected");
  return new Contract(escrowAddress, escrowAbi, signer);
}

export async function getOrderTrackerContract() {
  if (!orderTrackerAddress) throw new Error("Missing order tracker address");
  const signer = await getSigner();
  if (!signer) throw new Error("Wallet not connected");
  return new Contract(orderTrackerAddress, orderTrackerAbi, signer);
}

export async function getReviewRegistryContract() {
  if (!reviewRegistryAddress) throw new Error("Missing review registry address");
  const signer = await getSigner();
  if (!signer) throw new Error("Wallet not connected");
  return new Contract(reviewRegistryAddress, reviewRegistryAbi, signer);
}
