import { StrategyChart } from './types';

// Simplified GTO-style ranges for demonstration
// In a real app, this would be a massive database or calculated on the fly
export const MOCK_STRATEGIES: StrategyChart[] = [
  {
    id: 'utg-open-100bb',
    situation: 'Open Raise (100BB Deep)',
    heroPosition: 'UTG',
    actions: { fold: 0.85, call: 0, raise: 0.15, raiseSize: 2.2 },
    range: {
      'AA': 1, 'KK': 1, 'QQ': 1, 'JJ': 1, 'TT': 1, '99': 1, '88': 1, '77': 0.5,
      'AKs': 1, 'AQs': 1, 'AJs': 1, 'ATs': 1, 'A9s': 1, 'A8s': 0.5, 'A5s': 1, 'A4s': 1,
      'KQs': 1, 'KJs': 1, 'KTs': 1, 'QJs': 1, 'QTs': 1, 'JTs': 1, 'T9s': 1, '98s': 1,
      'AKo': 1, 'AQo': 1, 'AJo': 0.5, 'KQo': 0.5
    }
  },
  {
    id: 'mp-open-100bb',
    situation: 'Open Raise (100BB Deep)',
    heroPosition: 'MP',
    actions: { fold: 0.81, call: 0, raise: 0.19, raiseSize: 2.2 },
    range: {
      'AA': 1, 'KK': 1, 'QQ': 1, 'JJ': 1, 'TT': 1, '99': 1, '88': 1, '77': 1, '66': 0.8,
      'AKs': 1, 'AQs': 1, 'AJs': 1, 'ATs': 1, 'A9s': 1, 'A8s': 1, 'A5s': 1, 'A4s': 1, 'A3s': 0.5,
      'KQs': 1, 'KJs': 1, 'KTs': 1, 'QJs': 1, 'QTs': 1, 'JTs': 1, 'T9s': 1, '98s': 1, '87s': 1,
      'AKo': 1, 'AQo': 1, 'AJo': 1, 'KQo': 0.8
    }
  },
  {
    id: 'co-open-100bb',
    situation: 'Open Raise (100BB Deep)',
    heroPosition: 'CO',
    actions: { fold: 0.70, call: 0, raise: 0.30, raiseSize: 2.3 },
    range: {
      'AA': 1, 'KK': 1, 'QQ': 1, 'JJ': 1, 'TT': 1, '99': 1, '88': 1, '77': 1, '66': 1, '55': 1, '44': 0.5,
      'AKs': 1, 'AQs': 1, 'AJs': 1, 'ATs': 1, 'A9s': 1, 'A8s': 1, 'A7s': 0.8, 'A6s': 0.5, 'A5s': 1, 'A4s': 1, 'A3s': 1, 'A2s': 1,
      'KQs': 1, 'KJs': 1, 'KTs': 1, 'K9s': 1, 'K8s': 0.5,
      'QJs': 1, 'QTs': 1, 'Q9s': 1, 'JTs': 1, 'T9s': 1, '98s': 1, '87s': 1, '76s': 1,
      'AKo': 1, 'AQo': 1, 'AJo': 1, 'ATo': 0.8, 'KQo': 1, 'KJo': 1, 'QJo': 1
    }
  },
  {
    id: 'btn-open-100bb',
    situation: 'Open Raise (100BB Deep)',
    heroPosition: 'BTN',
    actions: { fold: 0.55, call: 0, raise: 0.45, raiseSize: 2.5 },
    range: {
      'AA': 1, 'KK': 1, 'QQ': 1, 'JJ': 1, 'TT': 1, '99': 1, '88': 1, '77': 1, '66': 1, '55': 1, '44': 1, '33': 1, '22': 1,
      'AKs': 1, 'AQs': 1, 'AJs': 1, 'ATs': 1, 'A9s': 1, 'A8s': 1, 'A7s': 1, 'A6s': 1, 'A5s': 1, 'A4s': 1, 'A3s': 1, 'A2s': 1,
      'KQs': 1, 'KJs': 1, 'KTs': 1, 'K9s': 1, 'K8s': 1, 'K7s': 0.8, 'K6s': 0.5,
      'QJs': 1, 'QTs': 1, 'Q9s': 1, 'Q8s': 0.8, 'Q7s': 0.5,
      'JTs': 1, 'J9s': 1, 'J8s': 0.8, 'T9s': 1, 'T8s': 0.8, '98s': 1, '87s': 1, '76s': 1, '65s': 1, '54s': 1,
      'AKo': 1, 'AQo': 1, 'AJo': 1, 'ATo': 1, 'A9o': 1, 'A8o': 0.5, 'A7o': 0.2,
      'KQo': 1, 'KJo': 1, 'KTo': 1, 'K9o': 0.5,
      'QJo': 1, 'QTo': 1, 'Q9o': 0.5,
      'JTo': 1, 'J9o': 0.3
    }
  },
  {
    id: 'sb-open-100bb',
    situation: 'Open Raise (100BB Deep)',
    heroPosition: 'SB',
    actions: { fold: 0.60, call: 0, raise: 0.40, raiseSize: 3.0 },
    range: {
      'AA': 1, 'KK': 1, 'QQ': 1, 'JJ': 1, 'TT': 1, '99': 1, '88': 1, '77': 1, '66': 1, '55': 1, '44': 1, '33': 1, '22': 1,
      'AKs': 1, 'AQs': 1, 'AJs': 1, 'ATs': 1, 'A9s': 1, 'A8s': 1, 'A7s': 1, 'A6s': 1, 'A5s': 1, 'A4s': 1, 'A3s': 1, 'A2s': 1,
      'KQs': 1, 'KJs': 1, 'KTs': 1, 'K9s': 1, 'K8s': 1, 'K7s': 0.5,
      'QJs': 1, 'QTs': 1, 'Q9s': 1, 'Q8s': 0.5,
      'JTs': 1, 'J9s': 1, 'T9s': 1, '98s': 1, '87s': 1, '76s': 1, '65s': 1,
      'AKo': 1, 'AQo': 1, 'AJo': 1, 'ATo': 1, 'A9o': 1, 'A8o': 0.5,
      'KQo': 1, 'KJo': 1, 'KTo': 1, 'QJo': 1, 'QTo': 1, 'JTo': 1
    }
  }
];

export const getStrategy = (position: string): StrategyChart | undefined => {
  return MOCK_STRATEGIES.find(s => s.heroPosition === position);
};
