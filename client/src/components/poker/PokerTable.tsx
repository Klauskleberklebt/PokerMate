import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Input } from "@/components/ui/input";
import { Position } from "@/lib/poker/types";
import { cn } from "@/lib/utils";
import { Info, Users, Calculator, X } from "lucide-react";
import { useState, useEffect, useMemo } from "react";
import { Slider } from "@/components/ui/slider";

interface PokerTableProps {
  heroPosition: Position;
  onPositionSelect: (pos: Position) => void;
  onActivePlayersChange?: (count: number, activePositions: Position[]) => void;
  equity?: { win: number; tie: number; loss: number } | null;
}

// All possible positions in clockwise order starting from BTN
const ALL_POSITIONS: { id: Position; label: string; description: string }[] = [
  { id: 'BTN', label: 'BTN', description: 'Button: Dealer Position. Beste Position im Spiel.' },
  { id: 'SB', label: 'SB', description: 'Small Blind: Zahlt halben Blind, agiert als vorletzter Preflop.' },
  { id: 'BB', label: 'BB', description: 'Big Blind: Zahlt vollen Blind, agiert als letzter Preflop.' },
  { id: 'UTG', label: 'UTG', description: 'Under The Gun: Muss als erster agieren.' },
  { id: 'UTG+1', label: 'UTG+1', description: 'Zweite Position.' },
  { id: 'MP', label: 'MP', description: 'Mittlere Position.' },
  { id: 'MP+1', label: 'MP+1', description: 'Mittlere Position + 1.' },
  { id: 'HJ', label: 'HJ', description: 'Hijack: Zwei Plätze rechts vom Button.' },
  { id: 'CO', label: 'CO', description: 'Cutoff: Ein Platz rechts vom Button. Starke Position.' },
];

// Helper to get positions based on player count
const getPositionsForCount = (count: number) => {
  if (count === 2) {
    return [
      { ...ALL_POSITIONS[0], style: 'bottom-[5%] left-[50%] -translate-x-1/2' }, // BTN/SB
      { ...ALL_POSITIONS[2], style: 'top-[5%] left-[50%] -translate-x-1/2' }    // BB
    ];
  }

  const activePositions = [];

  // Always BTN, SB, BB
  activePositions.push(ALL_POSITIONS[0]); // BTN
  activePositions.push(ALL_POSITIONS[1]); // SB
  activePositions.push(ALL_POSITIONS[2]); // BB

  // Let's map standard positions based on count
  let usedIds: Position[] = ['BTN', 'SB', 'BB'];

  if (count >= 4) usedIds.push('CO');
  if (count >= 5) usedIds.push('UTG');
  if (count >= 6) usedIds.push('MP');
  if (count >= 7) usedIds.push('HJ');
  if (count >= 8) usedIds.push('UTG+1');
  if (count >= 9) usedIds.push('MP+1');

  // Revised layout: Push players to the edges to clear the center
  return usedIds.map((id, index) => {
    const posData = ALL_POSITIONS.find(p => p.id === id)!;
    let style = '';

    // Oval Arrangement based on table aspect ratio
    // Bottom: BTN
    // Bottom-Right: CO
    // Right: HJ
    // Top-Right: MP+1, MP
    // Top-Left: UTG, UTG+1
    // Left: BB
    // Bottom-Left: SB

    // EXTREME Edge Positioning (On the Rail) - Fully utilizing overflow-visible

    // Bottom Row
    if (id === 'BTN') style = 'bottom-[-8%] left-[50%] -translate-x-1/2';
    else if (id === 'SB') style = 'bottom-[-2%] left-[10%]';
    else if (id === 'CO') style = 'bottom-[-2%] right-[10%]';

    // Middle Row (Sides) - Push OUTSIDE
    else if (id === 'BB') style = 'top-[50%] left-[-6%] -translate-y-1/2';
    else if (id === 'HJ') style = 'top-[50%] right-[-6%] -translate-y-1/2';

    // Top Row
    else if (id === 'UTG') style = 'top-[-2%] left-[10%]';
    else if (id === 'MP') style = 'top-[-2%] right-[10%]';
    else if (id === 'UTG+1') style = 'top-[-8%] left-[32%]';
    else if (id === 'MP+1') style = 'top-[-8%] right-[32%]';

    return { ...posData, style };
  });
};

export function PokerTable({ heroPosition, onPositionSelect, onActivePlayersChange, equity }: PokerTableProps) {
  const [playerCount, setPlayerCount] = useState(6);
  const [foldedPlayers, setFoldedPlayers] = useState<Position[]>([]);

  // Pot Odds Calculator State
  const [showCalculator, setShowCalculator] = useState(false);
  const [potSize, setPotSize] = useState<string>("");
  const [callAmount, setCallAmount] = useState<string>("");

  const positions = useMemo(() => getPositionsForCount(playerCount), [playerCount]);

  const { count, activePositions } = useMemo(() => {
    const activePosList = positions
      .map(p => p.id)
      .filter(id => !foldedPlayers.includes(id) && id !== heroPosition);

    return {
      count: activePosList.length,
      activePositions: activePosList
    };
  }, [positions, foldedPlayers, heroPosition]);

  useEffect(() => {
    if (onActivePlayersChange) {
      onActivePlayersChange(count, activePositions);
    }
  }, [count, activePositions]);

  useEffect(() => {
    setFoldedPlayers([]);
  }, [playerCount]);

  const toggleFold = (pos: Position, e: React.MouseEvent) => {
    e.stopPropagation();
    if (pos === heroPosition) return;

    setFoldedPlayers(prev =>
      prev.includes(pos)
        ? prev.filter(p => p !== pos)
        : [...prev, pos]
    );
  };

  // Pot Odds Calculation
  const oddsCalculation = useMemo(() => {
    const pot = parseFloat(potSize);
    const call = parseFloat(callAmount);

    if (!potSize || !callAmount || isNaN(pot) || isNaN(call) || call <= 0 || pot <= 0) return null;

    const totalPot = pot + call;
    const requiredEquity = (call / totalPot) * 100;
    const oddsRatio = pot / call;

    let isProfitable = null;
    if (equity) {
      isProfitable = equity.win >= requiredEquity;
    }

    return { requiredEquity, oddsRatio, isProfitable };
  }, [potSize, callAmount, equity]);

  return (
    <div className="space-y-4">
      {/* Controls */}
      {/* Controls */}
      <div className="flex flex-col gap-4 mb-6 bg-card/50 p-4 rounded-xl border border-border/50 shadow-sm">
        <div className="flex flex-wrap justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium">Spieleranzahl: {playerCount}</span>
          </div>

          {/* Calculator Toggle - Moved to be more distinct */}
          <div className="flex items-center gap-4">
            <Button
              variant={showCalculator ? "default" : "secondary"}
              size="sm"
              onClick={() => setShowCalculator(!showCalculator)}
              className={cn("h-8 px-4 text-xs font-bold gap-2 shadow-sm border border-border", showCalculator ? "bg-amber-600 hover:bg-amber-700 text-white" : "hover:bg-accent")}
            >
              <Calculator className="w-3 h-3" />
              {showCalculator ? "Rechner Schließen" : "Pot Odds Rechner öffnen"}
            </Button>

            <div className="text-xs text-emerald-500 flex items-center gap-1 font-semibold animate-pulse hidden md:flex">
              <Info className="w-3 h-3" />
              Hover & Klick ✕ zum Folden
            </div>
          </div>
        </div>

        <Slider
          value={[playerCount]}
          onValueChange={(vals) => setPlayerCount(vals[0])}
          min={2}
          max={9}
          step={1}
          className="w-full"
        />
      </div>

      {/* Table */}
      <div className="relative w-full aspect-[2/1] bg-[#1a472a] rounded-[100px] border-[12px] border-[#2d1b14] shadow-[inset_0_0_40px_rgba(0,0,0,0.5)] overflow-visible isolate">
        {/* Felt Texture Overlay */}
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/felt.png')] opacity-30 pointer-events-none rounded-[88px]" />

        {/* Table Logo/Center */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0">
          <div className="text-emerald-900/40 font-black text-6xl tracking-widest rotate-0 opacity-50">POKER PRO</div>
        </div>

        {/* Pot Odds Calculator Overlay - POSITIONED BOTTOM RIGHT to avoid overlap */}
        {showCalculator && (
          <div className="absolute bottom-4 right-16 z-50 w-48 bg-black/95 backdrop-blur-xl rounded-xl border border-amber-500/50 p-4 shadow-2xl animate-in fade-in slide-in-from-bottom-4 zoom-in-95">
            <div className="flex justify-between items-center mb-3">
              <h4 className="text-[10px] font-bold text-amber-500 uppercase flex items-center gap-1">
                <Calculator className="w-3 h-3" /> Pot Odds
              </h4>
              <button onClick={() => setShowCalculator(false)} className="hover:bg-white/10 rounded p-0.5"><X className="w-3 h-3 text-muted-foreground hover:text-white" /></button>
            </div>

            <div className="space-y-2">
              <div>
                <label className="text-[9px] text-muted-foreground block mb-0.5">Pot Größe (BB)</label>
                <Input
                  type="number"
                  value={potSize}
                  onChange={(e) => setPotSize(e.target.value)}
                  className="h-6 text-xs bg-white/10 border-white/10 text-right pr-2"
                  placeholder="100"
                />
              </div>
              <div>
                <label className="text-[9px] text-muted-foreground block mb-0.5">Call Betrag (BB)</label>
                <Input
                  type="number"
                  value={callAmount}
                  onChange={(e) => setCallAmount(e.target.value)}
                  className="h-6 text-xs bg-white/10 border-white/10 text-right pr-2"
                  placeholder="Auszahlen"
                />
              </div>
            </div>

            {oddsCalculation && (
              <div className="mt-3 pt-2 border-t border-white/10 space-y-1">
                <div className="flex justify-between text-[10px]">
                  <span className="text-muted-foreground">Benötigte Equity:</span>
                  <span className="font-bold text-white">{oddsCalculation.requiredEquity.toFixed(1)}%</span>
                </div>
                {equity && (
                  <div className="flex justify-between text-[10px]">
                    <span className="text-muted-foreground">Deine Equity:</span>
                    <span className={cn("font-bold", equity.win >= oddsCalculation.requiredEquity ? "text-emerald-400" : "text-rose-400")}>
                      {equity.win.toFixed(1)}%
                    </span>
                  </div>
                )}
                {oddsCalculation.isProfitable !== null && (
                  <div className={cn(
                    "mt-2 text-center text-xs font-black py-1 rounded",
                    oddsCalculation.isProfitable ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30" : "bg-rose-500/20 text-rose-400 border border-rose-500/30"
                  )}>
                    {oddsCalculation.isProfitable ? "PROFITABEL (CALL)" : "UNPROFITABEL (FOLD)"}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Dealer Button */}
        <div className="absolute bottom-[18%] left-[55%] w-6 h-6 bg-white rounded-full border-2 border-slate-300 flex items-center justify-center shadow-md z-20 pointer-events-none">
          <span className="text-black font-bold text-xs">D</span>
        </div>

        {/* Positions */}
        {positions.map((pos) => {
          const isHero = heroPosition === pos.id;
          const isFolded = foldedPlayers.includes(pos.id);

          return (
            <Tooltip key={pos.id}>
              <TooltipTrigger asChild>
                <div
                  className={cn(
                    "absolute transition-all duration-300",
                    pos.style
                  )}
                >
                  <div className="relative group">
                    {/* Player Circle */}
                    <button
                      onClick={() => onPositionSelect(pos.id)}
                      className={cn(
                        "w-12 h-12 sm:w-16 sm:h-16 rounded-full flex flex-col items-center justify-center border-2 shadow-lg transition-all",
                        isHero
                          ? "bg-blue-600 text-white border-blue-400 ring-4 ring-blue-500/30 scale-110 z-10"
                          : isFolded
                            ? "bg-slate-900/50 text-slate-500 border-slate-700 grayscale"
                            : "bg-slate-800 text-slate-200 border-slate-600 hover:bg-slate-700"
                      )}
                    >
                      <span className="text-xs sm:text-sm font-black tracking-wide">{pos.label}</span>
                      {isHero && <span className="text-[9px] uppercase font-bold mt-0.5 text-blue-200">Hero</span>}
                      {isFolded && <span className="text-[9px] uppercase font-bold mt-0.5 text-rose-300">Fold</span>}
                    </button>

                    {/* Fold Toggle (Only for non-Hero) */}
                    {!isHero && (
                      <button
                        onClick={(e) => toggleFold(pos.id, e)}
                        className={cn(
                          "absolute -top-3 -right-3 w-7 h-7 rounded-full border-2 flex items-center justify-center shadow-md transition-all hover:scale-110 z-20",
                          isFolded
                            ? "bg-emerald-600 border-emerald-500 text-white hover:bg-emerald-500"
                            : "bg-rose-600 border-rose-500 text-white hover:bg-rose-500"
                        )}
                        title={isFolded ? "Spieler wieder aktivieren" : "Spieler folden"}
                      >
                        <span className="text-xs font-bold">{isFolded ? "✓" : "✕"}</span>
                      </button>
                    )}
                  </div>
                </div>
              </TooltipTrigger>
              <TooltipContent side="top" className="bg-slate-900 border-slate-800 text-slate-200">
                <p className="font-bold">{pos.label}</p>
                <p className="text-xs text-slate-400">{pos.description}</p>
              </TooltipContent>
            </Tooltip>
          );
        })}

        {/* Community Cards Area / Equity Display */}
        <div className={cn(
          "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[34%] h-[24%] rounded-xl flex flex-col items-center justify-center pointer-events-none transition-all duration-500 backdrop-blur-sm z-0",
          equity ? (
            equity.win > 50 ? "border-2 border-purple-500/60 bg-purple-950/40 shadow-[0_0_40px_rgba(168,85,247,0.25)]" :
              equity.win > 30 ? "border-2 border-emerald-500/60 bg-emerald-950/40 shadow-[0_0_40px_rgba(16,185,129,0.25)]" :
                equity.win > 16 ? "border-2 border-yellow-500/60 bg-yellow-950/20 shadow-[0_0_30px_rgba(234,179,8,0.2)]" :
                  "border-2 border-white/10 bg-black/40"
          ) : "border-2 border-white/5"
        )}>
          {equity ? (
            <div className="text-center animate-in fade-in zoom-in duration-300" translate="no">
              <div className="text-[9px] text-emerald-400 font-bold uppercase tracking-wider mb-0.5">Win Equity</div>
              <div className="text-2xl sm:text-3xl font-black text-white drop-shadow-[0_0_10px_rgba(16,185,129,0.5)]">
                {equity.win.toFixed(1)}%
              </div>
              <div className="text-[8px] text-slate-400 mt-0.5">
                vs {count} Gegner
              </div>
            </div>
          ) : (
            <span className="text-white/20 text-[10px] font-mono font-bold tracking-[0.2em] text-center leading-relaxed">COMMUNITY<br />CARDS</span>
          )}
        </div>
      </div>
    </div>
  );
}
