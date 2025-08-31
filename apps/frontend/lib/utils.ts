import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatAddress(address: string): string {
  if (!address) return '';
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export function formatBalance(balance: bigint): string {
  return (Number(balance) / 1e18).toFixed(4);
}

export function getCardColor(suit: string): string {
  switch (suit) {
    case 'hearts':
    case 'diamonds':
      return 'text-red-600';
    case 'clubs':
    case 'spades':
      return 'text-black';
    default:
      return 'text-gray-600';
  }
}

export function getSuitSymbol(suit: string): string {
  const symbols = {
    hearts: '♥',
    diamonds: '♦',
    clubs: '♣',
    spades: '♠'
  };
  return symbols[suit as keyof typeof symbols] || suit;
}
