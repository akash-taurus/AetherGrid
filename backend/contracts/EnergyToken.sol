// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title EnergyToken (AETHER)
 * @dev ERC-20 compliant token representing 1 AETHER = 1 kWh of verified clean solar generation.
 * Aligned with PM Surya Ghar Decentralized Energy Attribute Certificates.
 */
contract EnergyToken {
    string public name = "AetherGrid Energy Token";
    string public symbol = "AETHER-KWH";
    uint8 public decimals = 18;
    uint256 public totalSupply;

    address public discomAuthority;
    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;

    event Transfer(address indexed from, address indexed to, uint256 value);
    event Approval(address indexed owner, address indexed spender, uint256 value);
    event EnergyMinted(address indexed prosumer, uint256 kwhAmount, uint256 timestamp);

    modifier onlyAuthority() {
        require(msg.sender == discomAuthority, "Caller is not DISCOM Authority");
        _;
    }

    constructor() {
        discomAuthority = msg.sender;
    }

    function mintFromVerifiedSolar(address prosumer, uint256 kwhAmount) external onlyAuthority {
        uint256 tokenAmount = kwhAmount * 10**18;
        totalSupply += tokenAmount;
        balanceOf[prosumer] += tokenAmount;
        emit EnergyMinted(prosumer, kwhAmount, block.timestamp);
        emit Transfer(address(0), prosumer, tokenAmount);
    }

    function transfer(address to, uint256 value) external returns (bool) {
        require(balanceOf[msg.sender] >= value, "Insufficient energy balance");
        balanceOf[msg.sender] -= value;
        balanceOf[to] += value;
        emit Transfer(msg.sender, to, value);
        return true;
    }

    function approve(address spender, uint256 value) external returns (bool) {
        allowance[msg.sender][spender] = value;
        emit Approval(msg.sender, spender, value);
        return true;
    }

    function transferFrom(address from, address to, uint256 value) external returns (bool) {
        require(balanceOf[from] >= value, "Insufficient balance");
        require(allowance[from][msg.sender] >= value, "Allowance exceeded");
        balanceOf[from] -= value;
        allowance[from][msg.sender] -= value;
        balanceOf[to] += value;
        emit Transfer(from, to, value);
        return true;
    }
}
