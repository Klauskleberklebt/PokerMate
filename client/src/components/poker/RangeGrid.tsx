import { cn } from "@/lib/utils";
import { getAllStartingHands, getHandType } from "@/lib/poker/utils";
import { StrategyChart } from "@/lib/poker/types";

interface RangeGridProps {
  strategy?: StrategyChart;
  onHandSelect?: (hand: string) => void;
  selectedHand?: string | null;
  equityMap?: Record<string, number>; // New: Heatmap Data
}

export function RangeGrid({ strategy, onHandSelect, selectedHand, equityMap }: RangeGridProps) {
  const hands = getAllStartingHands();

  const getHandColor = (hand: string) => {
    // Priority 1: Heatmap (if data exists)
    if (equityMap && typeof equityMap[hand] === 'number') {
      const eq = equityMap[hand];
      if (eq >= 60) return "bg-purple-600 text-white font-black shadow-[0_0_15px_rgba(147,51,234,0.6)]"; // Ultra Monster
      if (eq >= 45) return "bg-fuchsia-600 text-white font-bold shadow-[0_0_10px_rgba(192,38,211,0.5)]"; // Monster
      if (eq >= 30) return "bg-emerald-600 text-white font-bold flex flex-col"; // Very Strong
      if (eq >= 22) return "bg-emerald-500 text-white"; // Strong
      if (eq >= 16) return "bg-yellow-400 text-black font-black shadow-sm"; // Above Average (Black on Yellow)
      if (eq >= 12) return "bg-orange-400 text-black font-bold"; // Weak (Black on Orange)
      if (eq >= 8) return "bg-rose-900 text-white font-medium"; // Bad (White on Dark Red)
      return "bg-slate-950 text-slate-300"; // Trash (Light Grey on Black)
    }

    // Priority 2: Strategy Chart
    if (!strategy) return "bg-secondary/20 hover:bg-secondary/40";

    const frequency = strategy.range[hand] || 0;

    if (frequency === 0) return "bg-secondary/10 text-muted-foreground/30";
    if (frequency === 1) return "bg-emerald-500 text-white shadow-[0_0_10px_rgba(16,185,129,0.4)]";
    if (frequency >= 0.5) return "bg-emerald-500/70 text-white";
    return "bg-emerald-500/40 text-white";
  };

  return (
    <div className="grid grid-cols-13 gap-0.5 p-1 bg-card/50 backdrop-blur-sm border border-border/50 rounded-lg shadow-2xl relative">
      {/* Legend for Heatmap if active */}
      {equityMap && (
        <div className="absolute -top-6 right-0 flex gap-2 text-[9px] font-mono text-muted-foreground">
          <span className="flex items-center gap-1"><div className="w-2 h-2 bg-purple-600 rounded-full"></div>Bombe</span>
          <span className="flex items-center gap-1"><div className="w-2 h-2 bg-emerald-500 rounded-full"></div>Gut</span>
          <span className="flex items-center gap-1"><div className="w-2 h-2 bg-rose-900/40 rounded-full"></div>Müll</span>
        </div>
      )}

      {hands.map((hand) => {
        const eq = equityMap?.[hand];
        return (
          <button
            key={hand}
            onClick={() => onHandSelect?.(hand)}
            className={cn(
              "aspect-square flex flex-col items-center justify-center transition-all duration-200 rounded-sm relative group overflow-hidden",
              getHandColor(hand),
              selectedHand === hand && "ring-2 ring-white z-20 scale-110 shadow-xl",
              getHandType(hand) === 'pair' && !equityMap && "border border-white/10"
            )}
          >
            {eq !== undefined ? (
              <div className="flex flex-col items-center justify-center w-full h-full">
                <span className="text-[9px] md:text-[11px] font-bold opacity-90 leading-none mb-0.5">{hand}</span>
                <span className="text-[10px] md:text-xs font-black tracking-tight leading-none" translate="no">
                  {eq.toFixed(0)}%
                </span>
              </div>
            ) : (
              <span className="text-[9px] md:text-[11px] font-bold leading-none tracking-tight">
                {hand}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
