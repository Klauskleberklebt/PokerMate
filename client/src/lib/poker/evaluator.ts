import { Card, HandStrength, Rank, Suit } from "./types";

const RANK_VALUES: Record<Rank, number> = {
  '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '8': 8, '9': 9,
  'T': 10, 'J': 11, 'Q': 12, 'K': 13, 'A': 14
};

export function evaluateHand(holeCards: [Card, Card], communityCards: Card[]): HandStrength {
  if (communityCards.length < 3) return 'High Card';

  const allCards = [...holeCards, ...communityCards];
  // Basic evaluator logic placeholder - a full evaluator is complex
  // For this MVP, we'll implement basic detection
  
  const isFlush = checkFlush(allCards);
  const isStraight = checkStraight(allCards);
  
  if (isFlush && isStraight) return 'Straight Flush'; // Simplified, doesn't check if same cards
  
  const pairs = checkPairs(allCards);
  
  if (pairs.fourOfAKind) return 'Four of a Kind';
  if (pairs.threeOfAKind && pairs.pairs >= 1) return 'Full House';
  if (isFlush) return 'Flush';
  if (isStraight) return 'Straight';
  if (pairs.threeOfAKind) return 'Three of a Kind';
  if (pairs.pairs >= 2) return 'Two Pair';
  if (pairs.pairs === 1) return 'One Pair';
  
  return 'High Card';
}

function checkFlush(cards: Card[]): boolean {
  const suits: Record<Suit, number> = { h: 0, d: 0, c: 0, s: 0 };
  cards.forEach(c => suits[c.suit]++);
  return Object.values(suits).some(count => count >= 5);
}

function checkStraight(cards: Card[]): boolean {
  const ranks = Array.from(new Set(cards.map(c => RANK_VALUES[c.rank]))).sort((a, b) => a - b);
  
  // Check for Ace low straight (A-2-3-4-5)
  if (ranks.includes(14)) ranks.unshift(1);
  
  let consecutive = 1;
  for (let i = 0; i < ranks.length - 1; i++) {
    if (ranks[i + 1] === ranks[i] + 1) {
      consecutive++;
      if (consecutive >= 5) return true;
    } else {
      consecutive = 1;
    }
  }
  return false;
}

function checkPairs(cards: Card[]) {
  const counts: Record<number, number> = {};
  cards.forEach(c => {
    const val = RANK_VALUES[c.rank];
    counts[val] = (counts[val] || 0) + 1;
  });
  
  const values = Object.values(counts);
  return {
    pairs: values.filter(c => c === 2).length,
    threeOfAKind: values.some(c => c === 3),
    fourOfAKind: values.some(c => c === 4)
  };
}
