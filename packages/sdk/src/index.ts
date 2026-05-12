import type { OrderSummary, AuditEvent, EscrowStatusResponse, ReviewStatusResponse } from "@chainsop/types";
import { Contract, JsonRpcProvider } from "ethers";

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

export function createApiClient(baseUrl: string) {
  return {
    async listRecentOrders(): Promise<OrderSummary[]> {
      const res = await fetch(`${baseUrl}/orders/recent`);
      const json = await res.json();
      return json.items as OrderSummary[];
    },
    async listAuditEvents(): Promise<AuditEvent[]> {
      const res = await fetch(`${baseUrl}/audit/events`);
      const json = await res.json();
      return json.items as AuditEvent[];
    },
    async getEscrowStatus(orderId: string, token: string): Promise<EscrowStatusResponse> {
      const res = await fetch(`${baseUrl}/escrow/status/${orderId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return (await res.json()) as EscrowStatusResponse;
    },
    async getReviewStatus(orderId: string, token: string): Promise<ReviewStatusResponse> {
      const res = await fetch(`${baseUrl}/reviews/verified/${orderId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return (await res.json()) as ReviewStatusResponse;
    }
  };
}

export function createWeb3Provider(rpcUrl: string) {
  return new JsonRpcProvider(rpcUrl);
}

export function createEscrowContract(address: string, provider: JsonRpcProvider) {
  return new Contract(address, escrowAbi, provider);
}

export function createOrderTrackerContract(address: string, provider: JsonRpcProvider) {
  return new Contract(address, orderTrackerAbi, provider);
}

export function createReviewRegistryContract(address: string, provider: JsonRpcProvider) {
  return new Contract(address, reviewRegistryAbi, provider);
}
