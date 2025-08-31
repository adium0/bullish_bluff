import { Server, Socket } from 'socket.io';
import { v4 as uuidv4 } from 'uuid';
import { Game, Player, Card, GameAction, ServerToClientEvents, ClientToServerEvents } from '../types';
import { GameLogic } from '../utils/gameLogic';

export class GameService {
  private games: Map<string, Game> = new Map();
  private playerToGame: Map<string, string> = new Map(); // socketId -> gameId
  private io: Server<ClientToServerEvents, ServerToClientEvents>;

  constructor(io: Server<ClientToServerEvents, ServerToClientEvents>) {
    this.io = io;
  }

  /**
   * Create a new game
   */
  createGame(buyIn: number, maxPlayers: number = 6): Game {
    const gameId = uuidv4();
    const game: Game = {
      id: gameId,
      players: [],
      pile: [],
      currentTurn: '',
      winners: [],
      buyIn,
      gameState: 'waiting',
      turnTimeout: null,
      turnStartTime: null,
      maxTurnTime: 15000 // 15 seconds
    };

    this.games.set(gameId, game);
    return game;
  }

  /**
   * Join a game
   */
  joinGame(socket: Socket, gameId: string, wallet: string): boolean {
    const game = this.games.get(gameId);
    if (!game) {
      socket.emit('error', { message: 'Game not found' });
      return false;
    }

    if (game.gameState !== 'waiting') {
      socket.emit('error', { message: 'Game already started' });
      return false;
    }

    if (game.players.length >= 6) {
      socket.emit('error', { message: 'Game is full' });
      return false;
    }

    // Check if player already in game
    const existingPlayer = game.players.find(p => p.wallet === wallet);
    if (existingPlayer) {
      // Reconnect existing player
      existingPlayer.id = socket.id;
      existingPlayer.isConnected = true;
      existingPlayer.lastSeen = new Date();
      this.playerToGame.set(socket.id, gameId);
      return true;
    }

    // Add new player
    const player: Player = {
      id: socket.id,
      wallet,
      hand: [],
      eliminated: false,
      isConnected: true,
      lastSeen: new Date()
    };

    game.players.push(player);
    this.playerToGame.set(socket.id, gameId);

    // Notify all players in the game
    this.io.to(gameId).emit('playerJoined', { player, game });

    return true;
  }

  /**
   * Start a game
   */
  startGame(gameId: string): boolean {
    const game = this.games.get(gameId);
    if (!game || game.gameState !== 'waiting') {
      return false;
    }

    if (game.players.length < 2) {
      return false;
    }

    // Create and shuffle deck
    const deck = GameLogic.createDeck();
    const seed = `${gameId}-${Date.now()}`;
    const shuffledDeck = GameLogic.shuffleDeck(deck, seed);

    // Deal cards
    const { playerHands } = GameLogic.dealCards(shuffledDeck, game.players.length);
    
    // Assign hands to players
    game.players.forEach((player, index) => {
      player.hand = playerHands[index];
    });

    // Set game state
    game.gameState = 'playing';
    game.currentTurn = game.players[0].id;
    game.turnStartTime = new Date();

    // Start turn timer
    this.startTurnTimer(game);

    // Notify all players
    this.io.to(gameId).emit('gameStarted', { game });

    return true;
  }

  /**
   * Handle player playing cards
   */
  playCards(socket: Socket, cards: Card[], claimedRank: string): boolean {
    const gameId = this.playerToGame.get(socket.id);
    if (!gameId) return false;

    const game = this.games.get(gameId);
    if (!game || game.gameState !== 'playing') return false;

    const player = game.players.find(p => p.id === socket.id);
    if (!player || player.eliminated) return false;

    if (game.currentTurn !== socket.id) {
      socket.emit('error', { message: 'Not your turn' });
      return false;
    }

    // Validate play
    if (!GameLogic.canPlayCards(player, cards, claimedRank as any)) {
      socket.emit('error', { message: 'Invalid play' });
      return false;
    }

    // Remove cards from hand
    GameLogic.removeCardsFromHand(player, cards);

    // Add to pile
    game.pile.push(...cards);

    // Check if player won (no cards left)
    if (player.hand.length === 0) {
      game.winners.push(player.wallet);
      player.eliminated = true;
      
      this.io.to(gameId).emit('playerEliminated', { playerId: socket.id, game });

      // Check if game should end
      if (GameLogic.shouldEndGame(game)) {
        this.endGame(gameId);
        return true;
      }
    }

    // Move to next player
    this.moveToNextPlayer(game);

    // Notify all players
    const action: GameAction = {
      type: 'play',
      cards,
      claimedRank: claimedRank as any
    };

    this.io.to(gameId).emit('turnPlayed', { playerId: socket.id, action, game });

    return true;
  }

  /**
   * Handle bluff call
   */
  callBluff(socket: Socket, targetPlayerId: string): boolean {
    const gameId = this.playerToGame.get(socket.id);
    if (!gameId) return false;

    const game = this.games.get(gameId);
    if (!game || game.gameState !== 'playing') return false;

    const caller = game.players.find(p => p.id === socket.id);
    const target = game.players.find(p => p.id === targetPlayerId);
    
    if (!caller || !target || caller.eliminated || target.eliminated) {
      return false;
    }

    // Check if bluff call is correct
    const wasTruthful = GameLogic.checkBluffCall(game.pile, game.pile[game.pile.length - 1]?.rank || 'A');
    
    let winnerId: string;
    if (wasTruthful) {
      // Caller was wrong, target gets pile
      winnerId = targetPlayerId;
      GameLogic.addCardsToHand(target, game.pile);
    } else {
      // Caller was right, caller gets pile
      winnerId = socket.id;
      GameLogic.addCardsToHand(caller, game.pile);
    }

    // Clear pile
    game.pile = [];

    // Notify all players
    this.io.to(gameId).emit('bluffCalled', { 
      callerId: socket.id, 
      targetId: targetPlayerId, 
      wasTruthful, 
      game 
    });

    this.io.to(gameId).emit('roundResolved', { winnerId, pile: [], game });

    // Move to next player
    this.moveToNextPlayer(game);

    return true;
  }

  /**
   * Handle player passing
   */
  pass(socket: Socket): boolean {
    const gameId = this.playerToGame.get(socket.id);
    if (!gameId) return false;

    const game = this.games.get(gameId);
    if (!game || game.gameState !== 'playing') return false;

    if (game.currentTurn !== socket.id) {
      return false;
    }

    // Move to next player
    this.moveToNextPlayer(game);

    return true;
  }

  /**
   * Handle player disconnection
   */
  handleDisconnect(socket: Socket): void {
    const gameId = this.playerToGame.get(socket.id);
    if (!gameId) return;

    const game = this.games.get(gameId);
    if (!game) return;

    const player = game.players.find(p => p.id === socket.id);
    if (player) {
      player.isConnected = false;
      player.lastSeen = new Date();
    }

    this.playerToGame.delete(socket.id);

    // If game is active and it's the player's turn, move to next player
    if (game.gameState === 'playing' && game.currentTurn === socket.id) {
      this.moveToNextPlayer(game);
    }
  }

  /**
   * Get game by ID
   */
  getGame(gameId: string): Game | undefined {
    return this.games.get(gameId);
  }

  /**
   * Get all waiting games
   */
  getWaitingGames(): Game[] {
    return Array.from(this.games.values()).filter(game => game.gameState === 'waiting');
  }

  /**
   * Move to next player in turn order
   */
  private moveToNextPlayer(game: Game): void {
    // Clear current turn timer
    if (game.turnTimeout) {
      clearTimeout(game.turnTimeout);
      game.turnTimeout = null;
    }

    const nextPlayerId = GameLogic.getNextPlayer(game, game.currentTurn);
    if (nextPlayerId) {
      game.currentTurn = nextPlayerId;
      game.turnStartTime = new Date();
      this.startTurnTimer(game);
    }
  }

  /**
   * Start turn timer
   */
  private startTurnTimer(game: Game): void {
    game.turnTimeout = setTimeout(() => {
      // Auto-pass on timeout
      this.moveToNextPlayer(game);
      this.io.to(game.id).emit('turnTimeout', { playerId: game.currentTurn, game });
    }, game.maxTurnTime);
  }

  /**
   * End game and determine winners
   */
  private endGame(gameId: string): void {
    const game = this.games.get(gameId);
    if (!game) return;

    game.gameState = 'ended';
    
    // Clear turn timer
    if (game.turnTimeout) {
      clearTimeout(game.turnTimeout);
      game.turnTimeout = null;
    }

    // Get winners
    const winners = GameLogic.getWinners(game);
    const winnerWallets = winners.map(w => w.wallet);

    this.io.to(gameId).emit('gameEnded', { winners: winnerWallets, game });
  }
}
