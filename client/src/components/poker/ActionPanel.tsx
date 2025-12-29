import { StrategyChart } from "@/lib/poker/types";
import { Card } from "@/lib/poker/types";
import { cn } from "@/lib/utils";

interface ActionPanelProps {
  strategy?: StrategyChart;
  selectedHand?: string | null;
  equity?: { win: number; tie: number; loss: number } | null;
  board?: Card[];
}

export function ActionPanel({ strategy, selectedHand, equity, board }: ActionPanelProps) {
  if (!strategy) {
    return (
      <div className="h-full flex items-center justify-center p-8 text-muted-foreground text-center border border-dashed border-border rounded-lg bg-card/30">
        <p>Wähle eine Position, um die Strategie zu sehen</p>
      </div>
    );
  }

  const handFrequency = selectedHand ? (strategy.range[selectedHand] || 0) : null;

  const getAction = () => {
    if (handFrequency === null) return null;
    if (handFrequency >= 0.9) return { type: 'RAISE', color: 'text-emerald-500', bg: 'bg-emerald-500/10 border-emerald-500/50' };
    if (handFrequency >= 0.5) return { type: 'MIXED', color: 'text-yellow-500', bg: 'bg-yellow-500/10 border-yellow-500/50' };
    return { type: 'FOLD', color: 'text-rose-500', bg: 'bg-rose-500/10 border-rose-500/50' };
  };

  // Generate contextual bet sizing recommendation
  const getBetSizing = () => {
    if (!selectedHand || !action || action.type === 'FOLD') return null;

    const hasBoard = board && board.length >= 3;
    const hasEquity = equity !== null && equity !== undefined;

    // High equity (>70%): Bet for value
    if (hasEquity && equity.win > 70) {
      if (hasBoard) {
        return { text: 'Bet 75% Pot', subtitle: 'Value Bet - Starke Hand' };
      }
      return { text: 'Raise auf 3BB', subtitle: 'Preflop Value Raise' };
    }

    // Good equity (50-70%): Standard bet
    if (hasEquity && equity.win >= 50) {
      if (hasBoard) {
        return { text: 'Bet 50% Pot', subtitle: 'Standard C-Bet' };
      }
      return { text: 'Raise auf 2.5BB', subtitle: 'Standard Raise' };
    }

    // Medium equity (35-50%): Small bet or mixed strategy
    if (hasEquity && equity.win >= 35) {
      if (hasBoard) {
        return { text: 'Bet 33% Pot', subtitle: 'Small Bet / Bluff' };
      }
      return { text: 'Raise auf 2BB', subtitle: 'Light Raise' };
    }

    // Default recommendations based on position
    if (strategy.actions.raiseSize) {
      return {
        text: `Raise auf ${strategy.actions.raiseSize}BB`,
        subtitle: 'GTO Opening Size'
      };
    }

    return { text: 'Raise auf 2.5BB', subtitle: 'Standard Raise' };
  };

  const action = getAction();
  const betSizing = getBetSizing();

  const isFold = selectedHand && action?.type === 'FOLD';
  const isMixed = selectedHand && action?.type === 'MIXED';
  const isRaise = selectedHand && action?.type === 'RAISE';

  return (
    <div className="bg-card border border-border rounded-xl shadow-2xl overflow-hidden">
      {/* Header Info */}
      <div className="bg-muted/30 p-4 flex justify-between items-center border-b border-white/5">
        <div>
          <div className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Deine Position</div>
          <div className="text-xl font-black text-primary tracking-tight">{strategy.heroPosition}</div>
        </div>
        {selectedHand && (
          <div className="text-right">
            <div className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Hand</div>
            <div className="text-2xl font-black font-mono tracking-tight">{selectedHand}</div>
          </div>
        )}
      </div>

      {/* Main Command Center - Traffic Light Style */}
      <div className="p-6 md:p-8 flex flex-col items-center justify-center bg-gradient-to-b from-card to-black/20">

        {/* Lights */}
        <div className="flex gap-6 mb-8">
          {/* Fold Light */}
          <div className={cn("w-16 h-16 rounded-full border-4 transition-all duration-300 flex items-center justify-center relative",
            isFold
              ? "bg-rose-500 border-rose-400 shadow-[0_0_40px_rgba(244,63,94,0.6)] scale-110"
              : "bg-rose-950/20 border-rose-900/30 grayscale opacity-40"
          )}>
            <span className="text-[10px] font-bold text-white/80 absolute -bottom-6">FOLD</span>
          </div>

          {/* Call/Mixed Light */}
          <div className={cn("w-16 h-16 rounded-full border-4 transition-all duration-300 flex items-center justify-center relative",
            isMixed
              ? "bg-yellow-500 border-yellow-400 shadow-[0_0_40px_rgba(234,179,8,0.6)] scale-110"
              : "bg-yellow-950/20 border-yellow-900/30 grayscale opacity-40"
          )}>
            <span className="text-[10px] font-bold text-white/80 absolute -bottom-6">CHECK/CALL</span>
          </div>

          {/* Raise Light */}
          <div className={cn("w-16 h-16 rounded-full border-4 transition-all duration-300 flex items-center justify-center relative",
            isRaise
              ? "bg-emerald-500 border-emerald-400 shadow-[0_0_40px_rgba(16,185,129,0.6)] scale-110"
              : "bg-emerald-950/20 border-emerald-900/30 grayscale opacity-40"
          )}>
            <span className="text-[10px] font-bold text-white/80 absolute -bottom-6">RAISE</span>
          </div>
        </div>

        {/* Action Text - HUGE */}
        <div className="text-center h-24 flex flex-col justify-center items-center">
          {selectedHand ? (
            <>
              {isFold && <div className="text-5xl md:text-6xl font-black text-rose-500 tracking-tighter animate-in zoom-in duration-300">FOLD</div>}

              {isMixed && <div className="text-5xl md:text-6xl font-black text-yellow-500 tracking-tighter animate-in zoom-in duration-300">MIXED</div>}

              {isRaise && (
                <div className="flex flex-col items-center">
                  <div className="text-5xl md:text-6xl font-black text-emerald-500 tracking-tighter animate-in zoom-in duration-300">RAISE</div>
                </div>
              )}

              {/* Bet Sizing Subtitle */}
              {betSizing && !isFold && (
                <div className="mt-2 text-xl md:text-2xl font-bold text-white/90 bg-white/5 py-1 px-4 rounded-lg border border-white/10 animate-in slide-in-from-bottom-2">
                  {betSizing.text}
                </div>
              )}
            </>
          ) : (
            <div className="text-muted-foreground text-lg animate-pulse">Wähle eine Hand...</div>
          )}
        </div>
      </div>

      {/* Footer Info Area - Equity & Stats */}
      {selectedHand && (
        <div className="grid grid-cols-2 border-t border-border divide-x divide-border bg-muted/30">
          <div className="p-4 flex flex-col items-center justify-center" translate="no">
            <div className="text-[10px] text-muted-foreground font-bold uppercase mb-1 tracking-wider">Win Equity</div>
            <div className="text-3xl font-black text-foreground">
              {equity ? `${equity.win.toFixed(1)}%` : '-'}
            </div>
          </div>
          <div className="p-4 flex flex-col items-center justify-center">
            <div className="text-[10px] text-muted-foreground font-bold uppercase mb-1 tracking-wider">GTO Frequency</div>
            <div className="text-3xl font-black text-foreground">
              {handFrequency !== null ? `${(handFrequency * 100).toFixed(0)}%` : '-'}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
