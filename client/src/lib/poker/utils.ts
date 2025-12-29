import { Rank, Suit, Card } from './types';

export const RANKS: Rank[] = ['2', '3', '4', '5', '6', '7', '8', '9', 'T', 'J', 'Q', 'K', 'A'];
export const SUITS: Suit[] = ['h', 'd', 'c', 's'];

export const getCardColor = (suit: Suit): string => {
  switch (suit) {
    case 'h': return 'text-rose-500';
    case 'd': return 'text-blue-500'; // Blue diamonds for 4-color deck
    case 'c': return 'text-emerald-500'; // Green clubs for 4-color deck
    case 's': return 'text-slate-900 dark:text-slate-200';
    default: return 'text-slate-900';
  }
};

export const getSuitSymbol = (suit: Suit): string => {
  switch (suit) {
    case 'h': return '♥';
    case 'd': return '♦';
    case 'c': return '♣';
    case 's': return '♠';
  }
};

// Generate all 169 starting hands (13x13 grid)
// Returns array of strings like "AA", "AKs", "AKo"
export const getAllStartingHands = (): string[] => {
  const hands: string[] = [];
  for (let i = RANKS.length - 1; i >= 0; i--) {
    for (let j = RANKS.length - 1; j >= 0; j--) {
      if (i === j) {
        hands.push(`${RANKS[i]}${RANKS[j]}`); // Pairs
      } else if (i > j) {
        hands.push(`${RANKS[i]}${RANKS[j]}s`); // Suited
      } else {
        hands.push(`${RANKS[j]}${RANKS[i]}o`); // Offsuit
      }
    }
  }
  return hands;
};

// Helper to check if a hand is a pair, suited, or offsuit
export const getHandType = (hand: string): 'pair' | 'suited' | 'offsuit' => {
  if (hand.length === 2) return 'pair';
  if (hand.endsWith('s')) return 'suited';
  return 'offsuit';
};

export const parseHand = (handStr: string): [Card, Card] | null => {
  if (!handStr) return null;
  
  // Example: "AKs" -> As Ks (simplified default suits)
  // Example: "AKo" -> As Kh
  // Example: "AA" -> As Ah
  
  const rank1 = handStr[0] as Rank;
  const rank2 = handStr[1] as Rank;
  const type = handStr.length === 3 ? handStr[2] : ''; // 's' or 'o' or empty for pairs
  
  if (type === 's') {
    // Suited: Give both Spades
    return [
      { rank: rank1, suit: 's' },
      { rank: rank2, suit: 's' }
    ];
  } else if (type === 'o') {
    // Offsuit: Spade and Heart
    return [
      { rank: rank1, suit: 's' },
      { rank: rank2, suit: 'h' }
    ];
  } else {
    // Pair: Spade and Heart
    return [
      { rank: rank1, suit: 's' },
      { rank: rank2, suit: 'h' }
    ];
  }
};
