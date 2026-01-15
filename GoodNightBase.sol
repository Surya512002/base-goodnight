// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract GoodNightBase {
    // FIXED: Updated to the correct checksummed address (Mixed Case)
    address payable public constant OWNER_WALLET = payable(0xB4BD7D410543cB27f42c562ab3fF5DC12fBDd42F);
    
    // Event to record the Good Night wish on the Base blockchain
    event NightWished(address indexed wisher, uint256 amount, uint256 timestamp);

    // Function to say Good Night
    // This function requires exactly 0.00001 ETH to work
    function sayGoodNight() external payable {
        require(msg.value >= 0.00001 ether, "You must send at least 0.00001 ETH");

        // 1. Emit the event so it shows up on the blockchain
        emit NightWished(msg.sender, msg.value, block.timestamp);

        // 2. Transfer the ETH immediately to your specific wallet
        (bool success, ) = OWNER_WALLET.call{value: msg.value}("");
        require(success, "Transfer to owner failed.");
    }

    // Allow the contract to receive ETH directly if needed
    receive() external payable {
        (bool success, ) = OWNER_WALLET.call{value: msg.value}("");
        require(success, "Transfer failed.");
    }
}
