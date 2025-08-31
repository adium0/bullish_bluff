import { GameLogic } from '../src/utils/gameLogic';
import { Card } from '../src/types';

describe('GameLogic', () => {
  describe('createDeck', () => {
    it('should create a standard 52-card deck', () => {
      const deck = GameLogic.createDeck();
      expect(deck).toHaveLength(52);
      
      // Check for all suits
      const suits = [...new Set(deck.map(card => card.suit))];
      expect(suits).toHaveLength(4);
      expect(suits).toContain('hearts');
      expect(suits).toContain('diamonds');
      expect(suits).toContain('clubs');
      expect(suits).toContain('spades');
      
      // Check for all ranks
      const ranks = [...new Set(deck.map(card => card.rank))];
      expect(ranks).toHaveLength(13);
      expect(ranks).toContain('A');
      expect(ranks).toContain('K');
      expect(ranks).toContain('Q');
      expect(ranks).toContain('J');
    });
  });

  describe('shuffleDeck', () => {
    it('should shuffle deck randomly', () => {
      const deck = GameLogic.createDeck();
      const shuffled = GameLogic.shuffleDeck(deck);
      
      expect(shuffled).toHaveLength(52);
      expect(shuffled).not.toEqual(deck); // Should be different order
    });

    it('should shuffle deck deterministically with seed', () => {
      const deck = GameLogic.createDeck();
      const seed = 'test-seed';
      
      const shuffled1 = GameLogic.shuffleDeck(deck, seed);
      const shuffled2 = GameLogic.shuffleDeck(deck, seed);
      
      expect(shuffled1).toEqual(shuffled2); // Same seed should produce same result
    });
  });

  describe('dealCards', () => {
    it('should deal cards to players', () => {
      const deck = GameLogic.createDeck();
      const playerCount = 4;
      
      const { playerHands, remainingDeck } = GameLogic.dealCards(deck, playerCount);
      
      expect(playerHands).toHaveLength(playerCount);
      expect(playerHands[0]).toHaveLength(13); // 52 / 4 = 13 cards each
      expect(remainingDeck).toHaveLength(0); // No remaining cards
    });

    it('should handle uneven card distribution', () => {
      const deck = GameLogic.createDeck();
      const playerCount = 3;
      
      const { playerHands, remainingDeck } = GameLogic.dealCards(deck, playerCount);
      
      expect(playerHands).toHaveLength(playerCount);
      expect(playerHands[0]).toHaveLength(17); // 52 / 3 = 17 cards each
      expect(remainingDeck).toHaveLength(1); // 1 card remaining
    });
  });

  describe('isValidPlay', () => {
    it('should validate truthful plays', () => {
      const cards: Card[] = [
        { suit: 'hearts', rank: 'A' },
        { suit: 'diamonds', rank: 'A' }
      ];
      
      expect(GameLogic.isValidPlay(cards, 'A')).toBe(true);
    });

    it('should reject false claims', () => {
      const cards: Card[] = [
        { suit: 'hearts', rank: 'A' },
        { suit: 'diamonds', rank: 'A' }
      ];
      
      expect(GameLogic.isValidPlay(cards, 'K')).toBe(false);
    });
  });

  describe('checkBluffCall', () => {
    it('should correctly identify truthful plays', () => {
      const pile: Card[] = [
        { suit: 'hearts', rank: 'A' },
        { suit: 'diamonds', rank: 'A' }
      ];
      
      expect(GameLogic.checkBluffCall(pile, 'A')).toBe(true);
    });

    it('should correctly identify bluffs', () => {
      const pile: Card[] = [
        { suit: 'hearts', rank: 'A' },
        { suit: 'diamonds', rank: 'K' }
      ];
      
      expect(GameLogic.checkBluffCall(pile, 'A')).toBe(false);
    });
  });

  describe('getCardDisplayName', () => {
    it('should format card names correctly', () => {
      const card: Card = { suit: 'hearts', rank: 'A' };
      expect(GameLogic.getCardDisplayName(card)).toBe('A♥');
    });
  });

  describe('getSuitSymbol', () => {
    it('should return correct suit symbols', () => {
      expect(GameLogic.getSuitSymbol('hearts')).toBe('♥');
      expect(GameLogic.getSuitSymbol('diamonds')).toBe('♦');
      expect(GameLogic.getSuitSymbol('clubs')).toBe('♣');
      expect(GameLogic.getSuitSymbol('spades')).toBe('♠');
    });
  });
});
