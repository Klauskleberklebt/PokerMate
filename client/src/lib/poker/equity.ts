import { evaluateHand } from "./evaluator";
import { Card, Rank, Suit } from "./types";
import { getAllStartingHands, parseHand, RANKS, SUITS } from "./utils";

// Helper to create a full deck
function createDeck(): Card[] {
  const deck: Card[] = [];
  for (const suit of SUITS) {
    for (const rank of RANKS) {
      deck.push({ rank, suit });
    }
  }
  return deck;
}

// Remove specific cards from a deck
function removeCards(deck: Card[], cardsToRemove: Card[]): Card[] {
  return deck.filter(c => 
    !cardsToRemove.some(r => r.rank === c.rank && r.suit === c.suit)
  );
}

const HAND_STRENGTH_ORDER = [
  'High Card',
  'One Pair',
  'Two Pair',
  'Three of a Kind',
  'Straight',
  'Flush',
  'Full House',
  'Four of a Kind',
  'Straight Flush',
  'Royal Flush'
];

function getHandScore(strength: string): number {
  return HAND_STRENGTH_ORDER.indexOf(strength);
}

function hasConflict(hand: [Card, Card], usedCards: Card[]): boolean {
  // Unrolled loop for performance since hand is always 2 cards
  const c1 = hand[0];
  const c2 = hand[1];
  
  for (let i = 0; i < usedCards.length; i++) {
    const u = usedCards[i];
    if ((u.rank === c1.rank && u.suit === c1.suit) || (u.rank === c2.rank && u.suit === c2.suit)) {
      return true;
    }
  }
  return false;
}

// Generate all combinations of k cards from the deck
function getCombinations(deck: Card[], k: number): Card[][] {
  const result: Card[][] = [];
  
  function backtrack(start: number, current: Card[]) {
    if (current.length === k) {
      result.push([...current]);
      return;
    }
    
    for (let i = start; i < deck.length; i++) {
      current.push(deck[i]);
      backtrack(i + 1, current);
      current.pop();
    }
  }
  
  backtrack(0, []);
  return result;
}

// Calculate equity using either exact enumeration (Postflop) or Monte Carlo (Preflop)
export function calculateEquity(
  heroHandStr: string, 
  villainRanges: string[][], // Array of ranges, one for each opponent
  board: Card[],
  iterations: number = 20000
): { win: number; tie: number; loss: number } {
  
  const heroHand = parseHand(heroHandStr);
  if (!heroHand) return { win: 0, tie: 0, loss: 0 };

  // Pre-parse all valid hands for each villain
  const parsedVillainRanges = villainRanges.map(range => 
    range
      .map(h => parseHand(h))
      .filter(h => h !== null) as [Card, Card][]
  );

  // Check if we can do exact calculation
  // Exact calculation is feasible if:
  // 1. It's River (0 cards to come) -> Just iterate all villain combos
  // 2. It's Turn (1 card to come) -> Iterate all villain combos * 46 cards (approx 46-50k iterations per villain hand)
  // 3. It's Flop (2 cards to come) -> Only if villain ranges are very small, otherwise too slow (1000+ combos * 1000 combos)
  
  const cardsToCome = 5 - board.length;
  const totalVillainCombos = parsedVillainRanges.reduce((acc, range) => acc * range.length, 1);
  
  // Threshold for exact calculation: 
  // If (VillainCombos * PossibleRunouts) < 100,000, we do exact calculation
  // River: Runouts = 1
  // Turn: Runouts = ~46
  // Flop: Runouts = ~1081 (47 choose 2)
  // Preflop: Runouts = ~1.7M (48 choose 5) -> Impossible
  
  let possibleRunouts = 1;
  if (cardsToCome === 1) possibleRunouts = 46;
  else if (cardsToCome === 2) possibleRunouts = 1081;
  else if (cardsToCome === 5) possibleRunouts = 1712304;

  const complexity = totalVillainCombos * possibleRunouts;
  
  // If complexity is low enough, use exact enumeration
  // We set a safe limit of 200,000 operations to keep UI responsive
  if (complexity < 200000 && cardsToCome <= 2) {
    return calculateExactEquity(heroHand, parsedVillainRanges, board);
  } else {
    return calculateMonteCarloEquity(heroHand, parsedVillainRanges, board, iterations);
  }
}

function calculateExactEquity(
  heroHand: [Card, Card],
  villainRanges: [Card, Card][][],
  board: Card[]
): { win: number; tie: number; loss: number } {
  let wins = 0;
  let ties = 0;
  let losses = 0;
  let totalScenarios = 0;

  const baseDeck = createDeck();
  const cardsToCome = 5 - board.length;

  // Helper to iterate through all villain combinations recursively
  function iterateVillains(
    villainIdx: number, 
    currentHands: [Card, Card][], 
    usedCards: Card[]
  ) {
    if (villainIdx >= villainRanges.length) {
      // All villains have hands, now iterate runouts
      const deck = removeCards(baseDeck, usedCards);
      
      if (cardsToCome === 0) {
        evaluateScenario(currentHands, board);
      } else {
        const runouts = getCombinations(deck, cardsToCome);
        for (const runout of runouts) {
          evaluateScenario(currentHands, [...board, ...runout]);
        }
      }
      return;
    }

    const range = villainRanges[villainIdx];
    for (const hand of range) {
      if (!hasConflict(hand, usedCards)) {
        iterateVillains(villainIdx + 1, [...currentHands, hand], [...usedCards, ...hand]);
      }
    }
  }

  function evaluateScenario(villainHands: [Card, Card][], finalBoard: Card[]) {
    totalScenarios++;
    
    const heroStrength = evaluateHand(heroHand, finalBoard);
    const heroScore = getHandScore(heroStrength);
    
    const villainScores = villainHands.map(vh => getHandScore(evaluateHand(vh, finalBoard)));
    const maxVillainScore = Math.max(...villainScores);

    if (heroScore > maxVillainScore) {
      wins++;
    } else if (heroScore < maxVillainScore) {
      losses++;
    } else {
      ties++;
    }
  }

  iterateVillains(0, [], [...heroHand, ...board]);

  if (totalScenarios === 0) return { win: 0, tie: 0, loss: 0 };

  return {
    win: (wins / totalScenarios) * 100,
    tie: (ties / totalScenarios) * 100,
    loss: (losses / totalScenarios) * 100
  };
}

function calculateMonteCarloEquity(
  heroHand: [Card, Card],
  villainRanges: [Card, Card][][],
  board: Card[],
  iterations: number
): { win: number; tie: number; loss: number } {
  let wins = 0;
  let ties = 0;
  let losses = 0;

  const baseDeck = createDeck();

  for (let i = 0; i < iterations; i++) {
    let currentUsedCards = [...heroHand, ...board];
    const villainHands: [Card, Card][] = [];
    let conflictFound = false;

    // 1. Pick a random hand for each villain
    for (const range of villainRanges) {
      let pickedHand: [Card, Card] | null = null;
      
      // Try random picking first (fast)
      for (let attempt = 0; attempt < 10; attempt++) {
        const candidate = range[Math.floor(Math.random() * range.length)];
        if (!hasConflict(candidate, currentUsedCards)) {
          pickedHand = candidate;
          break;
        }
      }

      // Fallback to filtering (slow but sure)
      if (!pickedHand) {
        const availableHands = range.filter(h => !hasConflict(h, currentUsedCards));
        if (availableHands.length === 0) {
          conflictFound = true;
          break; 
        }
        pickedHand = availableHands[Math.floor(Math.random() * availableHands.length)];
      }

      villainHands.push(pickedHand);
      currentUsedCards.push(...pickedHand);
    }

    if (conflictFound) continue;

    // 2. Deal remaining board
    let deck = removeCards(baseDeck, currentUsedCards);
    const cardsToDeal = 5 - board.length;
    
    const runout: Card[] = [];
    for (let k = 0; k < cardsToDeal; k++) {
      const randIdx = Math.floor(Math.random() * deck.length);
      runout.push(deck[randIdx]);
      deck[randIdx] = deck[deck.length - 1];
      deck.pop();
    }
    
    const finalBoard = [...board, ...runout];

    // 3. Evaluate
    const heroStrength = evaluateHand(heroHand, finalBoard);
    const heroScore = getHandScore(heroStrength);
    
    const villainScores = villainHands.map(vh => getHandScore(evaluateHand(vh, finalBoard)));
    const maxVillainScore = Math.max(...villainScores);

    if (heroScore > maxVillainScore) {
      wins++;
    } else if (heroScore < maxVillainScore) {
      losses++;
    } else {
      ties++;
    }
  }

  const totalValid = wins + ties + losses;
  if (totalValid === 0) return { win: 0, tie: 0, loss: 0 };

  return {
    win: (wins / totalValid) * 100,
    tie: (ties / totalValid) * 100,
    loss: (losses / totalValid) * 100
  };
}
