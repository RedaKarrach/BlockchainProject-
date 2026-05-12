// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import { Ownable } from "@openzeppelin/contracts/access/Ownable.sol";
import { AccessControl } from "@openzeppelin/contracts/access/AccessControl.sol";

contract OrderTracker is Ownable, AccessControl {
    bytes32 public constant WRITER_ROLE = keccak256("WRITER_ROLE");

    enum OrderState {
        ORDER_PLACED,
        PAYMENT_CONFIRMED,
        SHIPPED,
        DELIVERED,
        DISPUTED,
        REFUNDED
    }

    struct TimelineEntry {
        OrderState state;
        uint64 timestamp;
        address actor;
    }

    mapping(bytes32 => TimelineEntry[]) private timeline;
    mapping(bytes32 => OrderState) public latestState;

    event OrderEventRecorded(bytes32 indexed orderId, OrderState state, address indexed actor, uint64 timestamp);

    error Unauthorized(address caller);

    constructor() Ownable(msg.sender) {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(WRITER_ROLE, msg.sender);
    }

    function setWriter(address account, bool enabled) external onlyOwner {
        if (enabled) {
            _grantRole(WRITER_ROLE, account);
        } else {
            _revokeRole(WRITER_ROLE, account);
        }
    }

    function recordEvent(bytes32 orderId, OrderState state, address actor) external {
        if (!hasRole(WRITER_ROLE, msg.sender)) {
            revert Unauthorized(msg.sender);
        }
        uint64 timestamp = uint64(block.timestamp);
        timeline[orderId].push(TimelineEntry({ state: state, timestamp: timestamp, actor: actor }));
        latestState[orderId] = state;
        emit OrderEventRecorded(orderId, state, actor, timestamp);
    }

    function getTimeline(bytes32 orderId) external view returns (TimelineEntry[] memory) {
        return timeline[orderId];
    }
}
