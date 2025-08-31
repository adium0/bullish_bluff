import { Card, Suit, Rank, Player, Game } from '../types';

export class GameLogic {
  private static readonly SUITS: Suit[] = ['hearts', 'diamonds', 'clubs', 'spades'];
  private static readonly RANKS: Rank[] = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

  /**
   * Create a standard 52-card deck
   */
  static createDeck(): Card[] {
    const deck: Card[] = [];
    for (const suit of this.SUITS) {
      for (const rank of this.RANKS) {
        deck.push({ suit, rank });
      }
    }
    return deck;
  }

  /**
   * Shuffle deck using Fisher-Yates algorithm with seed
   */
  static shuffleDeck(deck: Card[], seed?: string): Card[] {
    const shuffled = [...deck];
    
    if (seed) {
      // Use seed for deterministic shuffling
      const seedNum = this.hashCode(seed);
      let random = this.seededRandom(seedNum);
      
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
    } else {
      // Random shuffle
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
    }
    
    return shuffled;
  }

  /**
   * Deal cards to players
   */
  static dealCards(deck: Card[], playerCount: number): { playerHands: Card[][], remainingDeck: Card[] } {
    const playerHands: Card[][] = Array(playerCount).fill(null).map(() => []);
    const cardsPerPlayer = Math.floor(deck.length / playerCount);
    
    for (let i = 0; i < cardsPerPlayer; i++) {
      for (let j = 0; j < playerCount; j++) {
        playerHands[j].push(deck[i * playerCount + j]);
      }
    }
    
    const remainingDeck = deck.slice(cardsPerPlayer * playerCount);
    
    return { playerHands, remainingDeck };
  }

  /**
   * Check if a play is valid (cards match claimed rank)
   */
  static isValidPlay(cards: Card[], claimedRank: Rank): boolean {
    return cards.every(card => card.rank === claimedRank);
  }

  /**
   * Check if a bluff call is correct
   */
  static checkBluffCall(pile: Card[], claimedRank: Rank): boolean {
    return pile.every(card => card.rank === claimedRank);
  }

  /**
   * Get next player in turn order
   */
  static getNextPlayer(game: Game, currentPlayerId: string): string | null {
    const currentIndex = game.players.findIndex(p => p.id === currentPlayerId);
    if (currentIndex === -1) return null;
    
    let nextIndex = (currentIndex + 1) % game.players.length;
    let attempts = 0;
    
    // Find next non-eliminated player
    while (game.players[nextIndex].eliminated && attempts < game.players.length) {
      nextIndex = (nextIndex + 1) % game.players.length;
      attempts++;
    }
    
    return attempts < game.players.length ? game.players[nextIndex].id : null;
  }

  /**
   * Check if game should end (3 winners or only 1 player left)
   */
  static shouldEndGame(game: Game): boolean {
    const activePlayers = game.players.filter(p => !p.eliminated);
    const winners = game.players.filter(p => p.hand.length === 0 && !p.eliminated);
    
    return activePlayers.length <= 1 || winners.length >= 3;
  }

  /**
   * Get winners of the game
   */
  static getWinners(game: Game): Player[] {
    return game.players.filter(p => p.hand.length === 0 && !p.eliminated);
  }

  /**
   * Check if a player can play cards (has the claimed rank)
   */
  static canPlayCards(player: Player, cards: Card[], claimedRank: Rank): boolean {
    // Check if player has the cards they're trying to play
    const hasCards = cards.every(card => 
      player.hand.some(handCard => 
        handCard.suit === card.suit && handCard.rank === card.rank
      )
    );
    
    if (!hasCards) return false;
    
    // If they're claiming the actual rank, it must be truthful
    if (this.isValidPlay(cards, claimedRank)) {
      return true;
    }
    
    // If they're bluffing, they can claim any rank
    return true;
  }

  /**
   * Remove cards from player's hand
   */
  static removeCardsFromHand(player: Player, cards: Card[]): void {
    for (const card of cards) {
      const index = player.hand.findIndex(c => 
        c.suit === card.suit && c.rank === card.rank
      );
      if (index !== -1) {
        player.hand.splice(index, 1);
      }
    }
  }

  /**
   * Add cards to player's hand
   */
  static addCardsToHand(player: Player, cards: Card[]): void {
    player.hand.push(...cards);
  }

  /**
   * Get card display name
   */
  static getCardDisplayName(card: Card): string {
    return `${card.rank}${this.getSuitSymbol(card.suit)}`;
  }

  /**
   * Get suit symbol
   */
  static getSuitSymbol(suit: Suit): string {
    const symbols = {
      hearts: '♥',
      diamonds: '♦',
      clubs: '♣',
      spades: '♠'
    };
    return symbols[suit];
  }

  /**
   * Simple hash function for seed generation
   */
  private static hashCode(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash);
  }

  /**
   * Seeded random number generator
   */
  private static seededRandom(seed: number): () => number {
    let state = seed;
    return () => {
      state = (state * 9301 + 49297) % 233280;
      return state / 233280;
    };
  }
}
