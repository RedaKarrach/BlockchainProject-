// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import { ChainShopEscrow } from "../ChainShopEscrow.sol";

contract ReentrantBuyer {
    ChainShopEscrow public escrow;
    bytes32 public orderId;
    bool public armed;

    function setup(address escrowAddress, bytes32 orderId_) external {
        escrow = ChainShopEscrow(escrowAddress);
        orderId = orderId_;
    }

    function createEscrow(address seller, uint128 amount, bytes32 orderHash, uint64 releaseTimeout) external {
        escrow.createEscrow(orderId, seller, amount, orderHash, releaseTimeout);
    }

    function depositPayment() external payable {
        escrow.depositPayment{ value: msg.value }(orderId);
    }

    function openDispute(string calldata reason) external {
        escrow.openDispute(orderId, reason);
    }

    function arm() external {
        armed = true;
    }

    receive() external payable {
        if (armed) {
            armed = false;
            escrow.refundBuyer(orderId);
        }
    }
}
