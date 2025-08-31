export type Suit = "hearts" | "diamonds" | "clubs" | "spades";
export type Rank = "A" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9" | "10" | "J" | "Q" | "K";

export interface Card {
  suit: Suit;
  rank: Rank;
}

export interface Player {
  id: string; // socket ID
  wallet: string;
  hand: Card[];
  eliminated: boolean;
  isConnected: boolean;
  lastSeen: Date;
}

export interface Game {
  id: string;
  players: Player[];
  pile: Card[];
  currentTurn: string; // player ID
  winners: string[];
  buyIn: number;
  gameState: "waiting" | "playing" | "ended";
  turnTimeout: NodeJS.Timeout | null;
  turnStartTime: Date | null;
  maxTurnTime: number; // 15 seconds
}

export interface GameAction {
  type: "play" | "bluff" | "call";
  cards?: Card[];
  claimedRank?: Rank;
}

export interface GameEvent {
  type: string;
  data: any;
  timestamp: Date;
}

// Socket.IO event types
export interface ServerToClientEvents {
  playerJoined: (data: { player: Player; game: Game }) => void;
  gameStarted: (data: { game: Game }) => void;
  turnPlayed: (data: { playerId: string; action: GameAction; game: Game }) => void;
  bluffCalled: (data: { callerId: string; targetId: string; wasTruthful: boolean; game: Game }) => void;
  roundResolved: (data: { winnerId: string; pile: Card[]; game: Game }) => void;
  playerEliminated: (data: { playerId: string; game: Game }) => void;
  gameEnded: (data: { winners: string[]; game: Game }) => void;
  turnTimeout: (data: { playerId: string; game: Game }) => void;
  error: (data: { message: string }) => void;
}

export interface ClientToServerEvents {
  joinGame: (data: { gameId: string; wallet: string }) => void;
  createGame: (data: { buyIn: number; maxPlayers: number }) => void;
  playCards: (data: { cards: Card[]; claimedRank: Rank }) => void;
  callBluff: (data: { targetPlayerId: string }) => void;
  pass: () => void;
  disconnect: () => void;
}
