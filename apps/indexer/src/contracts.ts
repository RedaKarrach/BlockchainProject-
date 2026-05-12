export const escrowAbi = [
  "event EscrowCreated(bytes32 indexed orderId, address indexed buyer, address indexed seller, uint256 amount, bytes32 orderHash)",
  "event PaymentDeposited(bytes32 indexed orderId, address indexed buyer, uint256 amount)",
  "event ShipmentMarked(bytes32 indexed orderId, address indexed seller)",
  "event DeliveryConfirmed(bytes32 indexed orderId, address indexed buyer)",
  "event DisputeOpened(bytes32 indexed orderId, address indexed buyer, string reason)",
  "event DisputeResolved(bytes32 indexed orderId, bool releaseToSeller, address indexed resolver)",
  "event AutoReleased(bytes32 indexed orderId, address indexed seller)",
  "event Refunded(bytes32 indexed orderId, address indexed buyer, address indexed resolver)",
  "event FundsReleased(bytes32 indexed orderId, address indexed seller, uint256 amount, address indexed trigger)"
];

export const orderTrackerAbi = [
  "event OrderEventRecorded(bytes32 indexed orderId, uint8 state, address indexed actor, uint64 timestamp)"
];

export const reviewRegistryAbi = [
  "event BuyerVerified(bytes32 indexed orderId, address indexed buyer, bytes32 indexed productId)",
  "event ReviewSubmitted(bytes32 indexed orderId, address indexed buyer, bytes32 indexed productId, uint8 rating, bytes32 contentHash)"
];
