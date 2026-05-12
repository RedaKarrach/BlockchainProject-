// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import { Ownable } from "@openzeppelin/contracts/access/Ownable.sol";
import { AccessControl } from "@openzeppelin/contracts/access/AccessControl.sol";

contract ReviewRegistry is Ownable, AccessControl {
    bytes32 public constant ESCROW_ROLE = keccak256("ESCROW_ROLE");

    struct Review {
        address buyer;
        bytes32 productId;
        uint8 rating;
        bytes32 contentHash;
        uint64 timestamp;
    }

    struct RatingAggregate {
        uint256 totalRatings;
        uint256 count;
    }

    mapping(bytes32 => address) public verifiedBuyerByOrder;
    mapping(bytes32 => Review) public reviewByOrder;
    mapping(bytes32 => RatingAggregate) public ratingByProduct;

    event BuyerVerified(bytes32 indexed orderId, address indexed buyer, bytes32 indexed productId);
    event ReviewSubmitted(bytes32 indexed orderId, address indexed buyer, bytes32 indexed productId, uint8 rating, bytes32 contentHash);

    error Unauthorized(address caller);
    error NotVerified(bytes32 orderId, address caller);
    error DuplicateReview(bytes32 orderId);
    error InvalidRating(uint8 rating);

    constructor() Ownable(msg.sender) {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(ESCROW_ROLE, msg.sender);
    }

    function setEscrow(address escrow, bool enabled) external onlyOwner {
        if (enabled) {
            _grantRole(ESCROW_ROLE, escrow);
        } else {
            _revokeRole(ESCROW_ROLE, escrow);
        }
    }

    function verifyBuyer(bytes32 orderId, address buyer, bytes32 productId) external {
        if (!hasRole(ESCROW_ROLE, msg.sender)) {
            revert Unauthorized(msg.sender);
        }
        verifiedBuyerByOrder[orderId] = buyer;
        emit BuyerVerified(orderId, buyer, productId);
    }

    function submitReview(bytes32 orderId, bytes32 productId, uint8 rating, bytes32 contentHash) external {
        if (verifiedBuyerByOrder[orderId] != msg.sender) {
            revert NotVerified(orderId, msg.sender);
        }
        if (reviewByOrder[orderId].buyer != address(0)) {
            revert DuplicateReview(orderId);
        }
        if (rating < 1 || rating > 5) {
            revert InvalidRating(rating);
        }

        reviewByOrder[orderId] = Review({
            buyer: msg.sender,
            productId: productId,
            rating: rating,
            contentHash: contentHash,
            timestamp: uint64(block.timestamp)
        });

        RatingAggregate storage aggregate = ratingByProduct[productId];
        aggregate.totalRatings += rating;
        aggregate.count += 1;

        emit ReviewSubmitted(orderId, msg.sender, productId, rating, contentHash);
    }

    function getProductRating(bytes32 productId) external view returns (uint256 totalRatings, uint256 count) {
        RatingAggregate storage aggregate = ratingByProduct[productId];
        return (aggregate.totalRatings, aggregate.count);
    }
}
