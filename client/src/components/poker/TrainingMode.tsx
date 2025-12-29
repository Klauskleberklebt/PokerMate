import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface QuizQuestion {
  id: number;
  situation: string;
  hand: string;
  board?: string[];
  options: { label: string; correct: boolean }[];
  explanation: string;
}

const QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    situation: "UTG eröffnet mit 2.5bb, du bist im BB mit 100bb Stack.",
    hand: "AJo",
    options: [
      { label: "Fold", correct: false },
      { label: "Call", correct: true },
      { label: "3-Bet", correct: false }
    ],
    explanation: "AJo ist eine Standard-Verteidigung (Defense) vom BB gegen eine UTG-Eröffnung. Eine 3-Bet isoliert dich gegen eine stärkere Range, und Folden ist angesichts der Pot Odds zu tight."
  },
  {
    id: 2,
    situation: "BTN eröffnet, du bist im SB. 100bb deep.",
    hand: "K9s",
    options: [
      { label: "Fold", correct: false },
      { label: "Call", correct: false },
      { label: "3-Bet", correct: true }
    ],
    explanation: "In moderner GTO-Strategie spielt der SB eine 3-Bet-oder-Fold-Strategie. K9s ist stark genug als Bluff/Value-Hand, um in deine 3-Bet-Range aufgenommen zu werden."
  }
];

export function TrainingMode() {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);

  const question = QUESTIONS[currentQuestion];

  const handleAnswer = (index: number) => {
    if (showResult) return;
    setSelectedOption(index);
    setShowResult(true);
    if (question.options[index].correct) {
      setScore(s => s + 1);
    }
  };

  const nextQuestion = () => {
    if (currentQuestion < QUESTIONS.length - 1) {
      setCurrentQuestion(c => c + 1);
      setSelectedOption(null);
      setShowResult(false);
    } else {
      // End of quiz
      alert(`Quiz beendet! Ergebnis: ${score}/${QUESTIONS.length}`);
      setCurrentQuestion(0);
      setSelectedOption(null);
      setShowResult(false);
      setScore(0);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <Card className="border-2 border-primary/20 shadow-2xl">
        <CardHeader>
          <CardTitle className="flex justify-between items-center">
            <span>Spot Trainer</span>
            <span className="text-sm font-normal text-muted-foreground">Frage {currentQuestion + 1}/{QUESTIONS.length}</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="p-6 bg-secondary/30 rounded-xl text-center space-y-4">
            <p className="text-lg font-medium">{question.situation}</p>
            <div className="text-4xl font-black tracking-tighter text-primary">{question.hand}</div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            {question.options.map((option, idx) => (
              <Button
                key={idx}
                variant={selectedOption === idx ? (option.correct ? "default" : "destructive") : "outline"}
                className={cn(
                  "h-16 text-lg font-bold transition-all",
                  showResult && option.correct && "bg-emerald-500 text-white hover:bg-emerald-600 ring-2 ring-emerald-500 ring-offset-2",
                  showResult && !option.correct && selectedOption === idx && "bg-rose-500 text-white hover:bg-rose-600"
                )}
                onClick={() => handleAnswer(idx)}
                disabled={showResult}
              >
                {option.label}
              </Button>
            ))}
          </div>

          {showResult && (
            <div className={cn(
              "p-4 rounded-lg border animate-in fade-in slide-in-from-top-2",
              question.options[selectedOption!].correct 
                ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400"
                : "bg-rose-500/10 border-rose-500/20 text-rose-600 dark:text-rose-400"
            )}>
              <div className="flex items-center gap-2 font-bold mb-1">
                {question.options[selectedOption!].correct 
                  ? <><CheckCircle2 className="w-5 h-5" /> Richtig!</>
                  : <><XCircle className="w-5 h-5" /> Falsch</>
                }
              </div>
              <p className="text-sm opacity-90">{question.explanation}</p>
            </div>
          )}
        </CardContent>
        <CardFooter className="justify-end">
          <Button onClick={nextQuestion} disabled={!showResult}>
            {currentQuestion < QUESTIONS.length - 1 ? "Nächste Hand" : "Quiz Beenden"}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
