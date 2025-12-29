import { useEffect, useState, useCallback } from "react";
import { PokerTable } from "@/components/poker/PokerTable";
import { RangeGrid } from "@/components/poker/RangeGrid";
import { HelpSection } from "@/components/poker/HelpSection";
import { StatsDashboard } from "@/components/poker/StatsDashboard";
import { TrainingMode } from "@/components/poker/TrainingMode";
import { BoardSelector } from "@/components/poker/BoardSelector";
import { ActionPanel } from "@/components/poker/ActionPanel";
import { Position, Card, HandStrength } from "@/lib/poker/types";
import { getStrategy } from "@/lib/poker/data";
import { evaluateHand } from "@/lib/poker/evaluator";
import { parseHand, getAllStartingHands } from "@/lib/poker/utils";
import { calculateEquity } from "@/lib/poker/equity";
import { Button } from "@/components/ui/button";
import { Settings, BarChart2, BookOpen, Crown, LayoutDashboard, HelpCircle } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

export default function Home() {
  const [heroPosition, setHeroPosition] = useState<Position>('UTG');
  const [selectedHand, setSelectedHand] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("strategy");
  const [board, setBoard] = useState<Card[]>([]);
  const [handStrength, setHandStrength] = useState<HandStrength | null>(null);

  // New state for automatic equity calculation
  const [activeOpponents, setActiveOpponents] = useState(5); // Default for 6-max (5 opponents)
  const [opponentPositions, setOpponentPositions] = useState<Position[]>([]);
  const [equity, setEquity] = useState<{ win: number; tie: number; loss: number } | null>(null);
  const [isHeatmapMode, setIsHeatmapMode] = useState(true);
  const [equityMap, setEquityMap] = useState<Record<string, number> | undefined>(undefined);

  const strategy = getStrategy(heroPosition);

  // Create stable callback reference
  const handleActivePlayersChange = useCallback((count: number, activePositions: Position[]) => {
    setActiveOpponents(count);
    setOpponentPositions(activePositions);
  }, []);

  // Hand Strength Evaluation
  useEffect(() => {
    if (selectedHand && board.length >= 3) {
      const holeCards = parseHand(selectedHand);
      if (holeCards) {
        const strength = evaluateHand(holeCards, board);
        setHandStrength(strength);
      }
    } else {
      setHandStrength(null);
    }
  }, [selectedHand, board]);

  // Automatic Equity Calculation
  useEffect(() => {
    if (!selectedHand || activeOpponents <= 0) {
      setEquity(null);
      return;
    }

    // Debounce calculation to avoid UI lag
    const timer = setTimeout(() => {
      // Intelligent Range Construction
      // Instead of random ranges, we use the GTO opening ranges for the active positions.
      // If we don't have a range for a position (e.g. BB), we fallback to random (100% range).

      const villainRanges = opponentPositions.length > 0
        ? opponentPositions.map(pos => {
          const strat = getStrategy(pos);
          if (strat && strat.range) {
            // Convert range object to array of hands played (> 0 frequency)
            return Object.entries(strat.range)
              .filter(([_, freq]) => freq > 0)
              .map(([hand]) => hand);
          }
          return getAllStartingHands(); // Fallback to Any Two Cards
        })
        : Array(activeOpponents).fill(getAllStartingHands()); // Fallback if no positions data

      // Use fewer iterations for live auto-calc to keep it snappy
      const result = calculateEquity(selectedHand, villainRanges, board, 1000);
      setEquity(result);
    }, 300);

    return () => clearTimeout(timer);
  }, [selectedHand, board, activeOpponents, opponentPositions]);

  // Heatmap Calculation Effect
  useEffect(() => {
    if (!isHeatmapMode) {
      setEquityMap(undefined);
      return;
    }

    let isCancelled = false;
    setEquityMap({}); // Reset on start

    const runBatch = async () => {
      const allHands = getAllStartingHands();

      // Construct Villain Ranges (Same logic as above)
      const villainRanges = opponentPositions.length > 0
        ? opponentPositions.map(pos => {
          const strat = getStrategy(pos);
          if (strat && strat.range) {
            return Object.entries(strat.range)
              .filter(([_, freq]) => freq > 0)
              .map(([hand]) => hand);
          }
          return getAllStartingHands();
        })
        : Array(activeOpponents).fill(getAllStartingHands());

      const CHUNK_SIZE = 10; // Process 10 hands per tick

      for (let i = 0; i < allHands.length; i += CHUNK_SIZE) {
        if (isCancelled) return;

        const chunk = allHands.slice(i, i + CHUNK_SIZE);
        const batchResults: Record<string, number> = {};

        chunk.forEach(hand => {
          // Low iterations (150) for speed, enough for heatmap visualization
          const res = calculateEquity(hand, villainRanges, board, 150);
          batchResults[hand] = res.win;
        });

        if (isCancelled) return;

        // Progressive update
        setEquityMap(prev => ({ ...prev, ...batchResults }));

        // Yield to main thread
        await new Promise(r => setTimeout(r, 0));
      }
    };

    const timer = setTimeout(() => {
      runBatch();
    }, 100); // 100ms debounce before starting the heavy matrix job

    return () => {
      isCancelled = true;
      clearTimeout(timer);
    };
  }, [isHeatmapMode, board, activeOpponents, opponentPositions]);

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* Header */}
      <header className="border-b border-border/40 bg-card/50 backdrop-blur-md sticky top-0 z-50">
        <div className="container mx-auto h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center font-bold text-primary-foreground shadow-[0_0_15px_rgba(124,58,237,0.5)]">
              P
            </div>
            <span className="font-bold text-xl tracking-tight">PokerPro</span>
          </div>

          <nav className="hidden md:flex items-center gap-2">
            <Button
              variant={activeTab === "strategy" ? "secondary" : "ghost"}
              onClick={() => setActiveTab("strategy")}
              className="text-sm"
            >
              <LayoutDashboard className="w-4 h-4 mr-2" />
              Strategie
            </Button>
            <Button
              variant={activeTab === "training" ? "secondary" : "ghost"}
              onClick={() => setActiveTab("training")}
              className="text-sm"
            >
              <BookOpen className="w-4 h-4 mr-2" />
              Training
            </Button>
            <Button
              variant={activeTab === "stats" ? "secondary" : "ghost"}
              onClick={() => setActiveTab("stats")}
              className="text-sm"
            >
              <BarChart2 className="w-4 h-4 mr-2" />
              Statistik
            </Button>
            <Button
              variant={activeTab === "help" ? "secondary" : "ghost"}
              onClick={() => setActiveTab("help")}
              className="text-sm"
            >
              <HelpCircle className="w-4 h-4 mr-2" />
              Hilfe
            </Button>
            <Button variant="outline" className="ml-4 border-primary/50 text-primary hover:bg-primary/10">
              <Crown className="w-4 h-4 mr-2" />
              Premium
            </Button>
          </nav>

          <Button variant="ghost" size="icon">
            <Settings className="w-5 h-5" />
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container mx-auto py-6 pb-24 md:pb-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">

          <TabsContent value="strategy" className="m-0">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Column: Table & Controls */}
              <div className="lg:col-span-5 space-y-6">
                <PokerTable
                  heroPosition={heroPosition}
                  onPositionSelect={setHeroPosition}
                  onActivePlayersChange={handleActivePlayersChange}
                  equity={equity}
                />

                <BoardSelector board={board} onBoardChange={setBoard} />

                {handStrength && (
                  <div className="p-4 bg-indigo-950/30 border border-indigo-500/30 rounded-xl animate-in fade-in slide-in-from-top-2">
                    <div className="text-xs text-indigo-400 uppercase tracking-wider font-bold mb-1">Aktuelle Handstärke</div>
                    <div className="text-2xl font-bold text-indigo-100">{handStrength}</div>
                  </div>
                )}

                <ActionPanel
                  strategy={strategy}
                  selectedHand={selectedHand}
                  equity={equity}
                  board={board}
                />
              </div>

              {/* Right Column: Range Grid */}
              <div className="lg:col-span-7">
                <div className="bg-card border border-border rounded-xl p-4 shadow-lg h-full flex flex-col">
                  <div className="flex flex-col gap-3 mb-4">
                    {/* Header Row */}
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h3 className="font-bold text-lg flex items-center gap-2">
                        Range Visualizer
                        {isHeatmapMode && <span className="text-[10px] bg-purple-500/20 text-purple-400 px-2 py-0.5 rounded-full animate-pulse">LIVE HEATMAP</span>}
                      </h3>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold text-muted-foreground uppercase hidden md:inline-block">Ansicht:</span>
                        <Button
                          variant={isHeatmapMode ? "default" : "outline"}
                          size="sm"
                          onClick={() => setIsHeatmapMode(!isHeatmapMode)}
                          className={cn("text-xs h-7 transition-all", isHeatmapMode ? "bg-purple-600 hover:bg-purple-700 shadow-[0_0_10px_rgba(147,51,234,0.3)] border-purple-500" : "border-dashed")}
                        >
                          {isHeatmapMode ? "✨ Live Equity" : "📚 GTO"}
                        </Button>
                      </div>
                    </div>

                    {/* Legend Row */}
                    {isHeatmapMode ? (
                      <div className="bg-black/30 backdrop-blur-sm rounded-lg p-3 border border-white/5">
                        <div className="flex flex-wrap gap-x-3 gap-y-2 text-[11px]">
                          <div className="flex items-center gap-1.5">
                            <div className="w-3.5 h-3.5 bg-purple-600 rounded shadow-sm"></div>
                            <span className="font-semibold text-white">60%+</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <div className="w-3.5 h-3.5 bg-fuchsia-600 rounded shadow-sm"></div>
                            <span className="font-semibold text-white">45%+</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <div className="w-3.5 h-3.5 bg-emerald-600 rounded shadow-sm"></div>
                            <span className="font-semibold text-white">30%+</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <div className="w-3.5 h-3.5 bg-emerald-500 rounded shadow-sm"></div>
                            <span className="font-semibold text-white">22%+</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <div className="w-3.5 h-3.5 bg-yellow-400 rounded shadow-sm border border-yellow-500"></div>
                            <span className="font-semibold text-white">16%+</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <div className="w-3.5 h-3.5 bg-orange-400 rounded shadow-sm border border-orange-500"></div>
                            <span className="font-semibold text-white">12%+</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <div className="w-3.5 h-3.5 bg-rose-900 rounded shadow-sm"></div>
                            <span className="font-semibold text-white">8%+</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <div className="w-3.5 h-3.5 bg-slate-950 rounded shadow-sm border border-slate-600"></div>
                            <span className="font-semibold text-white">&lt;8%</span>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="flex gap-3 text-xs pl-1">
                        <div className="flex items-center gap-1.5">
                          <div className="w-3 h-3 bg-emerald-500 rounded-sm shadow-sm"></div>
                          <span className="font-medium">Raise</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <div className="w-3 h-3 bg-yellow-500 rounded-sm shadow-sm"></div>
                          <span className="font-medium">Mixed</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <div className="w-3 h-3 bg-secondary/20 border border-border rounded-sm shadow-sm"></div>
                          <span className="font-medium">Fold</span>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex-1">
                    <RangeGrid
                      strategy={strategy}
                      selectedHand={selectedHand}
                      onHandSelect={setSelectedHand}
                      equityMap={equityMap}
                    />
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="training" className="m-0 py-8">
            <TrainingMode />
          </TabsContent>

          <TabsContent value="stats" className="m-0 py-8">
            <StatsDashboard />
          </TabsContent>

          <TabsContent value="help" className="m-0 py-8">
            <HelpSection />
          </TabsContent>

        </Tabs>
      </main>

      {/* Mobile Bottom Navigation */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-background/95 backdrop-blur-lg border-t border-border z-50 flex justify-around items-center p-2 pb-safe-area-inset-bottom shadow-[0_-5px_20px_rgba(0,0,0,0.3)]">
        <button
          onClick={() => setActiveTab("strategy")}
          className={cn(
            "flex flex-col items-center justify-center p-2 rounded-xl transition-all w-16",
            activeTab === "strategy" ? "text-primary bg-primary/10" : "text-muted-foreground hover:bg-muted"
          )}
        >
          <LayoutDashboard className="w-5 h-5 mb-1" />
          <span className="text-[10px] font-bold">Tisch</span>
        </button>
        <button
          onClick={() => setActiveTab("training")}
          className={cn(
            "flex flex-col items-center justify-center p-2 rounded-xl transition-all w-16",
            activeTab === "training" ? "text-primary bg-primary/10" : "text-muted-foreground hover:bg-muted"
          )}
        >
          <BookOpen className="w-5 h-5 mb-1" />
          <span className="text-[10px] font-bold">Training</span>
        </button>
        <button
          onClick={() => setActiveTab("stats")}
          className={cn(
            "flex flex-col items-center justify-center p-2 rounded-xl transition-all w-16",
            activeTab === "stats" ? "text-primary bg-primary/10" : "text-muted-foreground hover:bg-muted"
          )}
        >
          <BarChart2 className="w-5 h-5 mb-1" />
          <span className="text-[10px] font-bold">Stats</span>
        </button>
        <button
          onClick={() => setActiveTab("help")}
          className={cn(
            "flex flex-col items-center justify-center p-2 rounded-xl transition-all w-16",
            activeTab === "help" ? "text-primary bg-primary/10" : "text-muted-foreground hover:bg-muted"
          )}
        >
          <HelpCircle className="w-5 h-5 mb-1" />
          <span className="text-[10px] font-bold">Hilfe</span>
        </button>
      </div>
    </div >
  );
}
