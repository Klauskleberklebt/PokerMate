export type Suit = 'h' | 'd' | 'c' | 's'; // hearts, diamonds, clubs, spades
export type Rank = '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | 'T' | 'J' | 'Q' | 'K' | 'A';

export interface Card {
  rank: Rank;
  suit: Suit;
}

export type Position = 'UTG' | 'UTG+1' | 'MP' | 'MP+1' | 'HJ' | 'CO' | 'BTN' | 'SB' | 'BB';

export interface HandRange {
  hands: string[]; // e.g., ["AA", "KK", "AKs", ...]
  frequency: number; // 0-100%
}

export interface StrategyChart {
  id: string;
  situation: string; // e.g., "Open Raise 100BB"
  heroPosition: Position;
  villainPosition?: Position; // Optional, for 3-bet/call spots
  actions: {
    fold: number;
    call: number;
    raise: number;
    raiseSize?: number;
  };
  range: Record<string, number>; // Hand combo -> frequency (0-1 = fold, >0 = play)
}

export type GameStage = 'Preflop' | 'Flop' | 'Turn' | 'River';

export interface BoardState {
  flop: [Card | null, Card | null, Card | null];
  turn: Card | null;
  river: Card | null;
}

export type HandStrength = 
  | 'High Card'
  | 'One Pair'
  | 'Two Pair'
  | 'Three of a Kind'
  | 'Straight'
  | 'Flush'
  | 'Full House'
  | 'Four of a Kind'
  | 'Straight Flush'
  | 'Royal Flush';
