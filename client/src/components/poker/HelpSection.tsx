import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, Calculator, LayoutGrid, Trophy } from "lucide-react";

export function HelpSection() {
  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Anleitung & Hilfe</h2>
        <p className="text-slate-400">Lerne, wie du Poker Strategy Pro optimal nutzt, um dein Spiel zu verbessern.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="bg-slate-900 border-slate-800">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <LayoutGrid className="w-5 h-5 text-blue-500" />
              Strategie & Ranges
            </CardTitle>
            <CardDescription>Wie du die Preflop-Tabellen liest</CardDescription>
          </CardHeader>
          <CardContent>
            <Accordion type="single" collapsible className="w-full">
              <AccordionItem value="item-1">
                <AccordionTrigger>Was bedeuten die Farben?</AccordionTrigger>
                <AccordionContent className="text-slate-400">
                  <ul className="list-disc pl-4 space-y-1">
                    <li><span className="text-emerald-500 font-bold">Grün (Raise)</span>: Diese Hände sind stark. Du solltest erhöhen (Raise), um den Pot aufzubauen.</li>
                    <li><span className="text-amber-500 font-bold">Gelb (Mixed)</span>: Diese Hände sind grenzwertig. Manchmal erhöhen, manchmal folden, je nach Gegner.</li>
                    <li><span className="text-slate-500 font-bold">Grau (Fold)</span>: Diese Hände sind zu schwach. Wirf sie weg (Fold).</li>
                  </ul>
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-2">
                <AccordionTrigger>Wie wähle ich meine Position?</AccordionTrigger>
                <AccordionContent className="text-slate-400">
                  Klicke auf den runden Tisch oben links. Wähle deinen Sitzplatz (z.B. "BTN" für Button). Die Strategie passt sich automatisch an deine Position an.
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </CardContent>
        </Card>

        <Card className="bg-slate-900 border-slate-800">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calculator className="w-5 h-5 text-emerald-500" />
              Equity Rechner
            </CardTitle>
            <CardDescription>Berechne deine Gewinnchancen</CardDescription>
          </CardHeader>
          <CardContent>
            <Accordion type="single" collapsible className="w-full">
              <AccordionItem value="item-1">
                <AccordionTrigger>Was ist Equity?</AccordionTrigger>
                <AccordionContent className="text-slate-400">
                  Equity ist deine Gewinnwahrscheinlichkeit in Prozent. Wenn du 70% Equity hast, gewinnst du langfristig in 70 von 100 Fällen.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-2">
                <AccordionTrigger>Wie nutze ich den Rechner?</AccordionTrigger>
                <AccordionContent className="text-slate-400">
                  1. Wähle deine Hand im Raster aus.<br/>
                  2. (Optional) Wähle Flop-Karten.<br/>
                  3. Wähle eine Gegner-Range (z.B. "Top 10%").<br/>
                  4. Klicke auf "Berechnen", um zu sehen, wie oft du gewinnst.
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </CardContent>
        </Card>

        <Card className="bg-slate-900 border-slate-800">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-500" />
              Training Modus
            </CardTitle>
            <CardDescription>Übe Situationen ohne Risiko</CardDescription>
          </CardHeader>
          <CardContent>
            <Accordion type="single" collapsible className="w-full">
              <AccordionItem value="item-1">
                <AccordionTrigger>Wie funktioniert das Quiz?</AccordionTrigger>
                <AccordionContent className="text-slate-400">
                  Dir wird eine zufällige Hand und Position gegeben. Du musst entscheiden: Raise oder Fold? Die App sagt dir sofort, ob du richtig lagst.
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </CardContent>
        </Card>

        <Card className="bg-slate-900 border-slate-800">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-purple-500" />
              Begriffe & Abkürzungen
            </CardTitle>
            <CardDescription>Poker-Sprache verstehen</CardDescription>
          </CardHeader>
          <CardContent>
            <Accordion type="single" collapsible className="w-full">
              <AccordionItem value="item-1">
                <AccordionTrigger>Wichtige Abkürzungen</AccordionTrigger>
                <AccordionContent className="text-slate-400 space-y-2">
                  <p><strong>BTN (Button):</strong> Der Dealer. Beste Position.</p>
                  <p><strong>SB/BB (Blinds):</strong> Zwangseinsätze vor dem Start.</p>
                  <p><strong>UTG (Under The Gun):</strong> Muss als Erster handeln.</p>
                  <p><strong>GTO:</strong> Game Theory Optimal (Mathematisch perfektes Spiel).</p>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
