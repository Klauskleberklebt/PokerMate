import { Button } from "@/components/ui/button";
import { calculateEquity } from "@/lib/poker/equity";
import { Card } from "@/lib/poker/types";
import { getAllStartingHands } from "@/lib/poker/utils";
import { Calculator, Play, RefreshCw, Users, Plus, Trash2 } from "lucide-react";
import { useState } from "react";

interface EquityCalculatorProps {
  heroHand: string | null;
  board: Card[];
}

type RangeType = 'random' | 'top10' | 'pairs';

interface Villain {
  id: number;
  rangeType: RangeType;
}

export function EquityCalculator({ heroHand, board }: EquityCalculatorProps) {
  const [equity, setEquity] = useState<{ win: number; tie: number; loss: number } | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const [villains, setVillains] = useState<Villain[]>([{ id: 1, rangeType: 'random' }]);

  const addVillain = () => {
    if (villains.length < 5) {
      setVillains([...villains, { id: Date.now(), rangeType: 'random' }]);
    }
  };

  const removeVillain = (id: number) => {
    if (villains.length > 1) {
      setVillains(villains.filter(v => v.id !== id));
    }
  };

  const updateVillainRange = (id: number, type: RangeType) => {
    setVillains(villains.map(v => v.id === id ? { ...v, rangeType: type } : v));
  };

  const handleCalculate = async () => {
    if (!heroHand) return;
    
    setIsCalculating(true);
    
    // Allow UI to update before heavy calculation
    setTimeout(() => {
      const allHands = getAllStartingHands();
      
      // Prepare ranges for all villains
      const villainRanges = villains.map(v => {
        if (v.rangeType === 'random') {
          return allHands;
        } else if (v.rangeType === 'top10') {
          return ["AA", "KK", "QQ", "JJ", "TT", "99", "88", "77", "AKs", "AQs", "AJs", "ATs", "KQs", "KJs", "QJs", "AKo", "AQo"];
        } else {
          return allHands.filter(h => h.length === 2); // Pairs
        }
      });

      const result = calculateEquity(heroHand, villainRanges, board, 2000);
      setEquity(result);
      setIsCalculating(false);
    }, 100);
  };

  if (!heroHand) return null;

  return (
    <div className="bg-slate-900 rounded-xl border border-slate-800 p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-slate-200 flex items-center gap-2">
          <Calculator className="w-4 h-4 text-blue-400" />
          Equity Rechner
        </h3>
        <div className="text-xs text-slate-500 flex items-center gap-1">
          <Users className="w-3 h-3" />
          {villains.length} Gegner
        </div>
      </div>

      <div className="space-y-3">
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <label className="text-xs text-slate-500 block">Gegner Ranges</label>
            {villains.length < 5 && (
              <button 
                onClick={addVillain}
                className="text-xs flex items-center gap-1 text-emerald-500 hover:text-emerald-400 transition-colors"
              >
                <Plus className="w-3 h-3" />
                Gegner hinzufügen
              </button>
            )}
          </div>
          
          <div className="space-y-2 max-h-[200px] overflow-y-auto pr-1 custom-scrollbar">
            {villains.map((villain, index) => (
              <div key={villain.id} className="flex items-center gap-2 bg-slate-950/50 p-2 rounded border border-slate-800">
                <span className="text-xs font-bold text-slate-500 w-6">#{index + 1}</span>
                <div className="flex-1 flex gap-1">
                  {(['random', 'top10', 'pairs'] as const).map(type => (
                    <button
                      key={type}
                      onClick={() => updateVillainRange(villain.id, type)}
                      className={`flex-1 text-[10px] py-1 px-1 rounded border transition-colors ${
                        villain.rangeType === type
                          ? 'bg-blue-600 border-blue-500 text-white'
                          : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700'
                      }`}
                    >
                      {type === 'random' ? 'Zufall' : type === 'top10' ? 'Top 10%' : 'Paare'}
                    </button>
                  ))}
                </div>
                {villains.length > 1 && (
                  <button 
                    onClick={() => removeVillain(villain.id)}
                    className="text-slate-600 hover:text-rose-500 transition-colors p-1"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        <Button 
          onClick={handleCalculate} 
          disabled={isCalculating}
          className="w-full bg-blue-600 hover:bg-blue-500 text-white"
        >
          {isCalculating ? (
            <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <Play className="w-4 h-4 mr-2" />
          )}
          Berechnen ({villains.length} vs Hero)
        </Button>

        {equity && (
          <div className="grid grid-cols-3 gap-2 pt-2 animate-in fade-in slide-in-from-top-2">
            <div className="bg-emerald-950/50 border border-emerald-900/50 rounded p-2 text-center">
              <div className="text-xs text-emerald-500 font-bold">SIEG</div>
              <div className="text-lg font-bold text-emerald-400">{equity.win.toFixed(1)}%</div>
            </div>
            <div className="bg-slate-800/50 border border-slate-700/50 rounded p-2 text-center">
              <div className="text-xs text-slate-500 font-bold">SPLIT</div>
              <div className="text-lg font-bold text-slate-400">{equity.tie.toFixed(1)}%</div>
            </div>
            <div className="bg-rose-950/50 border border-rose-900/50 rounded p-2 text-center">
              <div className="text-xs text-rose-500 font-bold">NIEDERLAGE</div>
              <div className="text-lg font-bold text-rose-400">{equity.loss.toFixed(1)}%</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
