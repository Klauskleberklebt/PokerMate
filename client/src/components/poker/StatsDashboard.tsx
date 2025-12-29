import { useState, useEffect } from "react";
import { Line, LineChart, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Trash2, Plus, TrendingUp, TrendingDown, DollarSign, Clock } from "lucide-react";

type Session = {
  id: string;
  date: string;
  profit: number;
  duration: number; // hours
  notes: string;
};

// Initial Mock Data to show the user "how it looks" until they delete it
const INITIAL_DATA: Session[] = [
  { id: '1', date: '2025-01-01', profit: 150, duration: 4, notes: 'Grind' },
  { id: '2', date: '2025-01-03', profit: -50, duration: 2, notes: 'Bad Beat' },
  { id: '3', date: '2025-01-05', profit: 320, duration: 6, notes: 'Hot Run' },
  { id: '4', date: '2025-01-08', profit: 80, duration: 3, notes: 'Steady' },
];

export function StatsDashboard() {
  const [sessions, setSessions] = useState<Session[]>(() => {
    const saved = localStorage.getItem('poker-sessions');
    return saved ? JSON.parse(saved) : INITIAL_DATA;
  });

  const [newProfit, setNewProfit] = useState("");
  const [newDuration, setNewDuration] = useState("");
  const [newNotes, setNewNotes] = useState("");

  useEffect(() => {
    localStorage.setItem('poker-sessions', JSON.stringify(sessions));
  }, [sessions]);

  const addSession = () => {
    if (!newProfit || !newDuration) return;

    const session: Session = {
      id: Date.now().toString(),
      date: new Date().toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' }),
      profit: parseFloat(newProfit),
      duration: parseFloat(newDuration),
      notes: newNotes
    };

    setSessions([...sessions, session]);
    setNewProfit("");
    setNewDuration("");
    setNewNotes("");
  };

  const deleteSession = (id: string) => {
    setSessions(sessions.filter(s => s.id !== id));
  };

  // Calculations
  const totalProfit = sessions.reduce((acc, s) => acc + s.profit, 0);
  const totalHours = sessions.reduce((acc, s) => acc + s.duration, 0);
  const hourlyRate = totalHours > 0 ? totalProfit / totalHours : 0;

  // Graph Data (Cumulative)
  const chartData = sessions.map((s, i) => {
    const cumulative = sessions.slice(0, i + 1).reduce((acc, curr) => acc + curr.profit, 0);
    return { ...s, cumulative };
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-500">

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="bg-card/50 backdrop-blur border-emerald-500/20">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Gesamt Profit</CardTitle>
            <DollarSign className={`h-4 w-4 ${totalProfit >= 0 ? 'text-emerald-500' : 'text-rose-500'}`} />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-black ${totalProfit >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
              {totalProfit > 0 ? '+' : ''}{totalProfit} BB
            </div>
            <p className="text-xs text-muted-foreground">Bankroll Entwicklung</p>
          </CardContent>
        </Card>

        <Card className="bg-card/50 backdrop-blur border-blue-500/20">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Stundenlohn</CardTitle>
            <TrendingUp className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-black text-blue-500">
              {hourlyRate.toFixed(1)} BB/h
            </div>
            <p className="text-xs text-muted-foreground">Effizienz deiner Zeit</p>
          </CardContent>
        </Card>

        <Card className="bg-card/50 backdrop-blur border-purple-500/20">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Spielzeit</CardTitle>
            <Clock className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-black text-purple-500">
              {totalHours} h
            </div>
            <p className="text-xs text-muted-foreground">Totale Grindzeit</p>
          </CardContent>
        </Card>
      </div>

      {/* Inputs & Graph */}
      <div className="grid gap-4 md:grid-cols-7">

        {/* Input Form */}
        <Card className="md:col-span-2 h-fit">
          <CardHeader>
            <CardTitle>Session Eintragen</CardTitle>
            <CardDescription>Füge deine Ergebnisse hinzu</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-bold text-muted-foreground">Profit (in BB)</label>
              <Input
                type="number"
                placeholder="+100 oder -50"
                value={newProfit}
                onChange={(e) => setNewProfit(e.target.value)}
                className="bg-background/50 border-white/10 text-lg font-mono"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-muted-foreground">Dauer (Stunden)</label>
              <Input
                type="number"
                placeholder="z.B. 4.5"
                value={newDuration}
                onChange={(e) => setNewDuration(e.target.value)}
                className="bg-background/50 border-white/10 text-lg font-mono"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-muted-foreground">Notiz (Optional)</label>
              <Input
                placeholder="z.B. Bad Beat vs Fish"
                value={newNotes}
                onChange={(e) => setNewNotes(e.target.value)}
                className="bg-background/50 border-white/10"
              />
            </div>
            <Button onClick={addSession} className="w-full bg-emerald-600 hover:bg-emerald-700 font-bold mt-2">
              <Plus className="w-4 h-4 mr-2" /> Session Speichern
            </Button>
          </CardContent>
        </Card>

        {/* Graph */}
        <Card className="md:col-span-5 flex flex-col">
          <CardHeader>
            <CardTitle>Profit Graph</CardTitle>
          </CardHeader>
          <CardContent className="flex-1 min-h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--muted-foreground)" opacity={0.1} />
                <XAxis dataKey="date" stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: 'var(--card)', borderRadius: '8px', border: '1px solid var(--border)', color: 'var(--foreground)' }}
                />
                <Line
                  type="monotone"
                  dataKey="cumulative"
                  stroke="var(--primary)"
                  strokeWidth={3}
                  dot={{ fill: 'var(--primary)', strokeWidth: 2 }}
                  activeDot={{ r: 8 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* History Table */}
      <Card>
        <CardHeader>
          <CardTitle>Session Historie</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border border-white/5 overflow-hidden">
            <table className="w-full text-sm text-left">
              <thead className="bg-white/5 text-muted-foreground font-bold uppercase text-xs">
                <tr>
                  <th className="p-3">Datum</th>
                  <th className="p-3">Notiz</th>
                  <th className="p-3 text-right">Dauer</th>
                  <th className="p-3 text-right">Profit</th>
                  <th className="p-3 text-center">Aktion</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {sessions.map((session) => (
                  <tr key={session.id} className="hover:bg-white/5 transition-colors">
                    <td className="p-3 font-mono">{session.date}</td>
                    <td className="p-3 text-muted-foreground">{session.notes || '-'}</td>
                    <td className="p-3 text-right font-mono">{session.duration}h</td>
                    <td className={`p-3 text-right font-black font-mono ${session.profit >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                      {session.profit > 0 ? '+' : ''}{session.profit} BB
                    </td>
                    <td className="p-3 text-center">
                      <Button variant="ghost" size="icon" onClick={() => deleteSession(session.id)} className="h-8 w-8 text-rose-500/50 hover:text-rose-500 hover:bg-rose-500/10">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
                {sessions.length === 0 && (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-muted-foreground">Keine Sessions eingetragen.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
