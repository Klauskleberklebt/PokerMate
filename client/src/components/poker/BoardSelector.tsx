import { Button } from "@/components/ui/button";
import { Card as CardType, Rank, Suit } from "@/lib/poker/types";
import { cn } from "@/lib/utils";
import { X } from "lucide-react";
import { useState } from "react";

interface BoardSelectorProps {
  board: CardType[];
  onBoardChange: (cards: CardType[]) => void;
}

const SUITS: { value: Suit; label: string; color: string }[] = [
  { value: 's', label: '♠', color: 'text-slate-400' },
  { value: 'h', label: '♥', color: 'text-rose-500' },
  { value: 'c', label: '♣', color: 'text-emerald-500' },
  { value: 'd', label: '♦', color: 'text-blue-400' },
];

const RANKS: Rank[] = ['A', 'K', 'Q', 'J', 'T', '9', '8', '7', '6', '5', '4', '3', '2'];

export function BoardSelector({ board, onBoardChange }: BoardSelectorProps) {
  const [selectedRank, setSelectedRank] = useState<Rank | null>(null);

  const handleCardSelect = (suit: Suit) => {
    if (!selectedRank) return;
    
    const newCard: CardType = { rank: selectedRank, suit };
    
    // Avoid duplicates
    if (board.some(c => c.rank === newCard.rank && c.suit === newCard.suit)) {
      setSelectedRank(null);
      return;
    }

    if (board.length < 5) {
      onBoardChange([...board, newCard]);
    }
    setSelectedRank(null);
  };

  const removeCard = (index: number) => {
    const newBoard = [...board];
    newBoard.splice(index, 1);
    onBoardChange(newBoard);
  };

  return (
    <div className="space-y-4 p-4 bg-slate-900/50 rounded-xl border border-slate-800">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-slate-400">Gemeinschaftskarten</h3>
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={() => onBoardChange([])}
          className="h-6 text-xs text-slate-500 hover:text-slate-300"
        >
          Löschen
        </Button>
      </div>

      {/* Selected Cards Display */}
      <div className="flex gap-2 min-h-[60px] p-2 bg-slate-950 rounded-lg border border-slate-800/50">
        {Array.from({ length: 5 }).map((_, i) => {
          const card = board[i];
          return (
            <div 
              key={i}
              className={cn(
                "relative w-10 h-14 rounded flex items-center justify-center text-lg font-bold border transition-all",
                card 
                  ? "bg-slate-800 border-slate-700" 
                  : "bg-slate-900/30 border-slate-800 border-dashed"
              )}
            >
              {card && (
                <>
                  <span className={cn(
                    SUITS.find(s => s.value === card.suit)?.color
                  )}>
                    {card.rank}{SUITS.find(s => s.value === card.suit)?.label}
                  </span>
                  <button 
                    onClick={() => removeCard(i)}
                    className="absolute -top-1.5 -right-1.5 bg-slate-900 rounded-full p-0.5 border border-slate-700 hover:border-rose-500 group"
                  >
                    <X className="w-2.5 h-2.5 text-slate-500 group-hover:text-rose-500" />
                  </button>
                </>
              )}
              {!card && i < 3 && <span className="text-xs text-slate-700">Flop</span>}
              {!card && i === 3 && <span className="text-xs text-slate-700">Turn</span>}
              {!card && i === 4 && <span className="text-xs text-slate-700">Riv</span>}
            </div>
          );
        })}
      </div>

      {/* Input Controls */}
      <div className="space-y-2">
        <div className="flex flex-wrap gap-1">
          {RANKS.map(rank => (
            <button
              key={rank}
              onClick={() => setSelectedRank(rank)}
              className={cn(
                "w-8 h-8 text-sm font-bold rounded transition-colors",
                selectedRank === rank
                  ? "bg-blue-600 text-white shadow-[0_0_10px_rgba(37,99,235,0.5)]"
                  : "bg-slate-800 text-slate-400 hover:bg-slate-700"
              )}
            >
              {rank}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          {SUITS.map(suit => (
            <button
              key={suit.value}
              disabled={!selectedRank}
              onClick={() => handleCardSelect(suit.value)}
              className={cn(
                "flex-1 h-10 rounded flex items-center justify-center text-xl transition-all",
                !selectedRank 
                  ? "opacity-50 cursor-not-allowed bg-slate-900 text-slate-600"
                  : "bg-slate-800 hover:bg-slate-700 " + suit.color
              )}
            >
              {suit.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
