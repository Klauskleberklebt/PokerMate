import { Lock, Crown } from "lucide-react";
import { Button } from "@/components/ui/button";

interface PremiumOverlayProps {
  title: string;
  description: string;
}

export function PremiumOverlay({ title, description }: PremiumOverlayProps) {
  return (
    <div className="absolute inset-0 bg-background/80 backdrop-blur-sm flex flex-col items-center justify-center text-center p-6 z-20 rounded-lg border border-border/50">
      <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mb-4 animate-pulse">
        <Lock className="w-8 h-8 text-primary" />
      </div>
      <h3 className="text-2xl font-bold mb-2 flex items-center gap-2">
        {title} <Crown className="w-5 h-5 text-yellow-500" />
      </h3>
      <p className="text-muted-foreground mb-6 max-w-xs">
        {description}
      </p>
      <Button className="bg-gradient-to-r from-primary to-purple-600 hover:from-primary/90 hover:to-purple-600/90 text-white shadow-lg shadow-primary/25">
        Unlock Premium
      </Button>
    </div>
  );
}
