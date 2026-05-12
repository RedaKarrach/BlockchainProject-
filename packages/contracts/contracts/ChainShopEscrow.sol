// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import { Ownable } from "@openzeppelin/contracts/access/Ownable.sol";
import { ReentrancyGuard } from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import { Address } from "@openzeppelin/contracts/utils/Address.sol";

interface IOrderTracker {
    enum OrderState {
        ORDER_PLACED,
        PAYMENT_CONFIRMED,
        SHIPPED,
        DELIVERED,
        DISPUTED,
        REFUNDED
    }

    function recordEvent(bytes32 orderId, OrderState state, address actor) external;
}

contract ChainShopEscrow is Ownable, ReentrancyGuard {
    using Address for address payable;

    enum EscrowState {
        Pending,
        Funded,
        Shipped,
        Delivered,
        Disputed,
        Released,
        Refunded
    }

    struct EscrowDeal {
        address buyer;
        address seller;
        uint128 amount;
        EscrowState state;
        uint64 createdAt;
        uint64 fundedAt;
        uint64 shippedAt;
        uint64 deliveredAt;
        uint64 releaseTimeout;
        bytes32 orderHash;
    }

    error EscrowExists(bytes32 orderId);
    error EscrowNotFound(bytes32 orderId);
    error InvalidState(EscrowState current);
    error Unauthorized(address caller);
    error InvalidAmount(uint256 expected, uint256 received);
    error TimeoutNotReached(uint256 current, uint256 required);

    mapping(bytes32 => EscrowDeal) private escrows;
    mapping(address => bool) private arbitrators;

    IOrderTracker public orderTracker;

    event EscrowCreated(bytes32 indexed orderId, address indexed buyer, address indexed seller, uint256 amount, bytes32 orderHash);
    event PaymentDeposited(bytes32 indexed orderId, address indexed buyer, uint256 amount);
    event ShipmentMarked(bytes32 indexed orderId, address indexed seller);
    event DeliveryConfirmed(bytes32 indexed orderId, address indexed buyer);
    event DisputeOpened(bytes32 indexed orderId, address indexed buyer, string reason);
    event DisputeResolved(bytes32 indexed orderId, bool releaseToSeller, address indexed resolver);
    event AutoReleased(bytes32 indexed orderId, address indexed seller);
    event Refunded(bytes32 indexed orderId, address indexed buyer, address indexed resolver);
    event FundsReleased(bytes32 indexed orderId, address indexed seller, uint256 amount, address indexed trigger);
    event ArbitratorUpdated(address indexed arbitrator, bool enabled);
    event OrderTrackerUpdated(address indexed tracker);

    modifier onlyBuyer(bytes32 orderId) {
        if (escrows[orderId].buyer != msg.sender) {
            revert Unauthorized(msg.sender);
        }
        _;
    }

    modifier onlySeller(bytes32 orderId) {
        if (escrows[orderId].seller != msg.sender) {
            revert Unauthorized(msg.sender);
        }
        _;
    }

    modifier onlyArbitrator() {
        if (!arbitrators[msg.sender] && owner() != msg.sender) {
            revert Unauthorized(msg.sender);
        }
        _;
    }

    constructor(address tracker) Ownable(msg.sender) {
        orderTracker = IOrderTracker(tracker);
    }

    function setOrderTracker(address tracker) external onlyOwner {
        orderTracker = IOrderTracker(tracker);
        emit OrderTrackerUpdated(tracker);
    }

    function setArbitrator(address account, bool enabled) external onlyOwner {
        arbitrators[account] = enabled;
        emit ArbitratorUpdated(account, enabled);
    }

    function getEscrow(bytes32 orderId) external view returns (EscrowDeal memory) {
        EscrowDeal memory escrow = escrows[orderId];
        if (escrow.buyer == address(0)) {
            revert EscrowNotFound(orderId);
        }
        return escrow;
    }

    function createEscrow(
        bytes32 orderId,
        address seller,
        uint128 amount,
        bytes32 orderHash,
        uint64 releaseTimeout
    ) external {
        if (escrows[orderId].buyer != address(0)) {
            revert EscrowExists(orderId);
        }
        if (seller == address(0) || amount == 0) {
            revert InvalidAmount(amount, amount);
        }

        escrows[orderId] = EscrowDeal({
            buyer: msg.sender,
            seller: seller,
            amount: amount,
            state: EscrowState.Pending,
            createdAt: uint64(block.timestamp),
            fundedAt: 0,
            shippedAt: 0,
            deliveredAt: 0,
            releaseTimeout: releaseTimeout,
            orderHash: orderHash
        });

        orderTracker.recordEvent(orderId, IOrderTracker.OrderState.ORDER_PLACED, msg.sender);

        emit EscrowCreated(orderId, msg.sender, seller, amount, orderHash);
    }

    function depositPayment(bytes32 orderId) external payable nonReentrant onlyBuyer(orderId) {
        EscrowDeal storage escrow = escrows[orderId];
        if (escrow.state != EscrowState.Pending) {
            revert InvalidState(escrow.state);
        }
        if (msg.value != escrow.amount) {
            revert InvalidAmount(escrow.amount, msg.value);
        }

        escrow.state = EscrowState.Funded;
        escrow.fundedAt = uint64(block.timestamp);

        orderTracker.recordEvent(orderId, IOrderTracker.OrderState.PAYMENT_CONFIRMED, msg.sender);

        emit PaymentDeposited(orderId, msg.sender, msg.value);
    }

    function markShipped(bytes32 orderId) external onlySeller(orderId) {
        EscrowDeal storage escrow = escrows[orderId];
        if (escrow.state != EscrowState.Funded) {
            revert InvalidState(escrow.state);
        }

        escrow.state = EscrowState.Shipped;
        escrow.shippedAt = uint64(block.timestamp);

        orderTracker.recordEvent(orderId, IOrderTracker.OrderState.SHIPPED, msg.sender);

        emit ShipmentMarked(orderId, msg.sender);
    }

    function confirmDelivery(bytes32 orderId) external nonReentrant onlyBuyer(orderId) {
        EscrowDeal storage escrow = escrows[orderId];
        if (escrow.state != EscrowState.Shipped) {
            revert InvalidState(escrow.state);
        }

        escrow.state = EscrowState.Delivered;
        escrow.deliveredAt = uint64(block.timestamp);

        orderTracker.recordEvent(orderId, IOrderTracker.OrderState.DELIVERED, msg.sender);

        emit DeliveryConfirmed(orderId, msg.sender);

        _releaseFunds(orderId, escrow);
    }

    function openDispute(bytes32 orderId, string calldata reason) external onlyBuyer(orderId) {
        EscrowDeal storage escrow = escrows[orderId];
        if (escrow.state != EscrowState.Funded && escrow.state != EscrowState.Shipped) {
            revert InvalidState(escrow.state);
        }

        escrow.state = EscrowState.Disputed;
        orderTracker.recordEvent(orderId, IOrderTracker.OrderState.DISPUTED, msg.sender);

        emit DisputeOpened(orderId, msg.sender, reason);
    }

    function resolveDispute(bytes32 orderId, bool releaseToSeller) external nonReentrant onlyArbitrator {
        EscrowDeal storage escrow = escrows[orderId];
        if (escrow.state != EscrowState.Disputed) {
            revert InvalidState(escrow.state);
        }

        if (releaseToSeller) {
            _releaseFunds(orderId, escrow);
        } else {
            escrow.state = EscrowState.Refunded;
            orderTracker.recordEvent(orderId, IOrderTracker.OrderState.REFUNDED, msg.sender);
            payable(escrow.buyer).sendValue(escrow.amount);
            emit Refunded(orderId, escrow.buyer, msg.sender);
        }

        emit DisputeResolved(orderId, releaseToSeller, msg.sender);
    }

    function autoReleaseAfterTimeout(bytes32 orderId) external nonReentrant {
        EscrowDeal storage escrow = escrows[orderId];
        if (escrow.state != EscrowState.Shipped) {
            revert InvalidState(escrow.state);
        }
        uint256 releaseAt = uint256(escrow.fundedAt) + uint256(escrow.releaseTimeout);
        if (block.timestamp < releaseAt) {
            revert TimeoutNotReached(block.timestamp, releaseAt);
        }
        escrow.deliveredAt = uint64(block.timestamp);
        orderTracker.recordEvent(orderId, IOrderTracker.OrderState.DELIVERED, address(this));
        _releaseFunds(orderId, escrow);
        emit AutoReleased(orderId, escrow.seller);
    }

    function refundBuyer(bytes32 orderId) external nonReentrant onlyArbitrator {
        EscrowDeal storage escrow = escrows[orderId];
        if (escrow.state != EscrowState.Disputed && escrow.state != EscrowState.Funded) {
            revert InvalidState(escrow.state);
        }

        escrow.state = EscrowState.Refunded;
        orderTracker.recordEvent(orderId, IOrderTracker.OrderState.REFUNDED, msg.sender);
        payable(escrow.buyer).sendValue(escrow.amount);
        emit Refunded(orderId, escrow.buyer, msg.sender);
    }

    function _releaseFunds(bytes32 orderId, EscrowDeal storage escrow) internal {
        if (escrow.state == EscrowState.Released || escrow.state == EscrowState.Refunded) {
            revert InvalidState(escrow.state);
        }

        escrow.state = EscrowState.Released;
        payable(escrow.seller).sendValue(escrow.amount);
        emit FundsReleased(orderId, escrow.seller, escrow.amount, msg.sender);
    }
}
