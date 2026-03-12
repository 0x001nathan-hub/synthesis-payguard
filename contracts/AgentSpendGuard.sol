// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title AgentSpendGuard
 * @notice Minimal on-chain guardrail module for AI-agent spending.
 * Human owner can set: allowlist, per-tx cap, and expiry window.
 */
contract AgentSpendGuard {
    address public owner;
    address public agent;
    uint256 public maxPerTx;
    uint256 public validUntil;

    mapping(address => bool) public allowlist;

    event PolicyUpdated(address indexed agent, uint256 maxPerTx, uint256 validUntil);
    event AllowlistUpdated(address indexed target, bool allowed);
    event SpendAuthorized(
        address indexed agent,
        address indexed target,
        uint256 amount,
        bytes32 indexed intentHash,
        uint256 timestamp
    );

    error NotOwner();
    error NotAgent();
    error PolicyExpired();
    error TargetNotAllowed();
    error AmountTooHigh();

    modifier onlyOwner() {
        if (msg.sender != owner) revert NotOwner();
        _;
    }

    modifier onlyAgent() {
        if (msg.sender != agent) revert NotAgent();
        _;
    }

    constructor(address _agent, uint256 _maxPerTx, uint256 _validUntil) {
        owner = msg.sender;
        agent = _agent;
        maxPerTx = _maxPerTx;
        validUntil = _validUntil;
    }

    function setPolicy(address _agent, uint256 _maxPerTx, uint256 _validUntil) external onlyOwner {
        agent = _agent;
        maxPerTx = _maxPerTx;
        validUntil = _validUntil;
        emit PolicyUpdated(_agent, _maxPerTx, _validUntil);
    }

    function setAllowlist(address target, bool allowed) external onlyOwner {
        allowlist[target] = allowed;
        emit AllowlistUpdated(target, allowed);
    }

    /// @notice Agent calls this before external payment execution.
    function authorizeSpend(address target, uint256 amount, bytes32 intentHash) external onlyAgent {
        if (block.timestamp > validUntil) revert PolicyExpired();
        if (!allowlist[target]) revert TargetNotAllowed();
        if (amount > maxPerTx) revert AmountTooHigh();
        emit SpendAuthorized(msg.sender, target, amount, intentHash, block.timestamp);
    }
}
