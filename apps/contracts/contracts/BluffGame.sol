// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title BluffGame
 * @dev Smart contract for the Bluff card game on Avalanche
 */
contract BluffGame is ReentrancyGuard, Ownable {
    // Game state
    mapping(address => bool) public joined;
    uint256 public buyIn;
    address[] public players;
    address[] public winners;
    uint256 public totalPool;
    bool public gameActive;
    uint256 public maxPlayers;
    
    // Events
    event PlayerJoined(address indexed player, uint256 amount);
    event GameStarted(address[] players, uint256 buyIn);
    event GameEnded(address[] winners, uint256 totalPool);
    event Payout(address indexed player, uint256 amount);
    event GameReset();
    
    // Errors
    error GameNotActive();
    error GameAlreadyActive();
    error PlayerAlreadyJoined();
    error PlayerNotJoined();
    error InvalidBuyIn();
    error InvalidWinnerCount();
    error NoWinners();
    error InsufficientBalance();
    error OnlyBackend();
    
    modifier onlyGameActive() {
        if (!gameActive) revert GameNotActive();
        _;
    }
    
    modifier onlyBackend() {
        if (msg.sender != owner()) revert OnlyBackend();
        _;
    }
    
    constructor() Ownable(msg.sender) {
        maxPlayers = 6;
    }
    
    /**
     * @dev Join the game by depositing the buy-in amount
     * @param amount The buy-in amount in AVAX
     */
    function joinGame(uint256 amount) external payable nonReentrant {
        if (gameActive) revert GameAlreadyActive();
        if (joined[msg.sender]) revert PlayerAlreadyJoined();
        if (amount != msg.value) revert InvalidBuyIn();
        if (players.length >= maxPlayers) revert("Max players reached");
        
        joined[msg.sender] = true;
        players.push(msg.sender);
        totalPool += amount;
        
        emit PlayerJoined(msg.sender, amount);
    }
    
    /**
     * @dev Start the game (called by backend)
     */
    function startGame() external onlyBackend {
        if (gameActive) revert GameAlreadyActive();
        if (players.length < 2) revert("Need at least 2 players");
        
        gameActive = true;
        buyIn = totalPool / players.length;
        
        emit GameStarted(players, buyIn);
    }
    
    /**
     * @dev End the game and set winners (called by backend)
     * @param _winners Array of winner addresses
     */
    function endGame(address[] calldata _winners) external onlyBackend onlyGameActive {
        if (_winners.length == 0) revert NoWinners();
        if (_winners.length > 3) revert InvalidWinnerCount();
        
        winners = _winners;
        gameActive = false;
        
        emit GameEnded(winners, totalPool);
    }
    
    /**
     * @dev Distribute payouts to winners
     */
    function payout() external nonReentrant {
        if (winners.length == 0) revert NoWinners();
        if (gameActive) revert GameNotActive();
        
        uint256 winnerShare = totalPool / winners.length;
        
        for (uint256 i = 0; i < winners.length; i++) {
            address winner = winners[i];
            (bool success, ) = winner.call{value: winnerShare}("");
            if (!success) revert("Transfer failed");
            
            emit Payout(winner, winnerShare);
        }
        
        // Reset game state
        _resetGame();
    }
    
    /**
     * @dev Reset the game state for a new game
     */
    function resetGame() external onlyOwner {
        _resetGame();
    }
    
    /**
     * @dev Internal function to reset game state
     */
    function _resetGame() internal {
        // Clear player data
        for (uint256 i = 0; i < players.length; i++) {
            joined[players[i]] = false;
        }
        
        delete players;
        delete winners;
        totalPool = 0;
        gameActive = false;
        buyIn = 0;
        
        emit GameReset();
    }
    
    /**
     * @dev Get all players
     */
    function getPlayers() external view returns (address[] memory) {
        return players;
    }
    
    /**
     * @dev Get all winners
     */
    function getWinners() external view returns (address[] memory) {
        return winners;
    }
    
    /**
     * @dev Get player count
     */
    function getPlayerCount() external view returns (uint256) {
        return players.length;
    }
    
    /**
     * @dev Check if address is a player
     */
    function isPlayer(address player) external view returns (bool) {
        return joined[player];
    }
    
    /**
     * @dev Emergency withdraw (only owner)
     */
    function emergencyWithdraw() external onlyOwner {
        (bool success, ) = owner().call{value: address(this).balance}("");
        if (!success) revert("Transfer failed");
    }
    
    /**
     * @dev Receive function to accept AVAX
     */
    receive() external payable {}
}
