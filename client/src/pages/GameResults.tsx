import { useEffect, useState, useMemo } from "react";
import { useRoute, Link } from "wouter";
import { useGame, useShuffleGame } from "@/hooks/use-games";
import confetti from "canvas-confetti";
import { motion } from "framer-motion";
import { Loader2, ArrowLeft, RefreshCw, Grid, List, Shuffle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { AssignmentCard } from "@/components/AssignmentCard";
import { ResultsTable } from "@/components/ResultsTable";

export default function GameResults() {
  const [, params] = useRoute("/game/:code");
  const code = params?.code || "";
  const { data, isLoading, error } = useGame(code);
  const { mutate: shuffleGame, isPending: isShuffling } = useShuffleGame();
  const [view, setView] = useState<"cards" | "list">("cards");

  // Fire confetti on load if data exists
  useEffect(() => {
    if (data) {
      const duration = 3000;
      const animationEnd = Date.now() + duration;
      const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

      const random = (min: number, max: number) => Math.random() * (max - min) + min;

      const interval: any = setInterval(function() {
        const timeLeft = animationEnd - Date.now();

        if (timeLeft <= 0) {
          return clearInterval(interval);
        }

        const particleCount = 50 * (timeLeft / duration);
        confetti({ ...defaults, particleCount, origin: { x: random(0.1, 0.3), y: Math.random() - 0.2 } });
        confetti({ ...defaults, particleCount, origin: { x: random(0.7, 0.9), y: Math.random() - 0.2 } });
      }, 250);

      return () => clearInterval(interval);
    }
  }, [data]);

  const organizedAssignments = useMemo(() => {
    if (!data) return [];

    const playerMap = new Map(data.players.map((p) => [p.id, p]));

    const grouped = new Map<
      number,
      {
        giverId: number;
        giverName: string;
        giverFamilyName?: string | null;
        restrictFamily?: boolean;
        recipients: { name: string; familyName?: string | null }[];
      }
    >();
    
    data.assignments.forEach(a => {
      const giver = playerMap.get(a.giverId);
      const receiver = playerMap.get(a.receiverId);

      if (!grouped.has(a.giverId)) {
        grouped.set(a.giverId, { 
          giverId: a.giverId, 
          giverName: giver?.name ?? a.giverName, 
          giverFamilyName: giver?.familyName ?? a.giverFamilyName ?? null,
          restrictFamily: Boolean(giver?.restrictFamily),
          recipients: [] 
        });
      }

      grouped.get(a.giverId)?.recipients.push({
        name: receiver?.name ?? a.receiverName,
        familyName: receiver?.familyName ?? a.receiverFamilyName ?? null,
      });
    });

    return Array.from(grouped.values()).sort((a, b) => a.giverName.localeCompare(b.giverName));
  }, [data]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAFAF8]">
        <div className="text-center">
          <Loader2 className="w-10 h-10 animate-spin text-primary mx-auto mb-4" />
          <p className="text-lg font-display text-muted-foreground animate-pulse">Retrieving the list...</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAFAF8]">
        <div className="max-w-md text-center p-8 bg-white rounded-2xl shadow-xl border">
          <h2 className="text-2xl font-bold font-display text-destructive mb-2">Game Not Found</h2>
          <p className="text-muted-foreground mb-6">We couldn't find a game with code <span className="font-mono font-bold bg-muted px-2 py-1 rounded">{code}</span>.</p>
          <Link href="/">
            <Button variant="default" className="w-full">Start New Game</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-[#FAFAF8] pb-20">
      <header className="bg-white border-b border-border/60 sticky top-0 z-50 backdrop-blur-md bg-white/80">
        <div className="container max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="ghost" size="icon" className="hover:bg-primary/10">
                <ArrowLeft className="w-5 h-5 text-primary" />
              </Button>
            </Link>
            <div>
              <h1 className="font-display font-bold text-xl sm:text-2xl leading-none">Assignments</h1>
              <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-2">
                Code: <span className="font-mono bg-muted px-1 rounded text-foreground font-bold">{code}</span>
              </p>
            </div>
          </div>
          
          <Link href="/">
            <Button variant="outline" size="sm" className="hidden sm:flex">
              <RefreshCw className="w-4 h-4 mr-2" />
              New Game
            </Button>
          </Link>
        </div>
      </header>

      <main className="container max-w-7xl mx-auto px-4 py-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-8">
          <div>
            <h2 className="text-3xl font-display font-bold text-foreground">
              Ready to exchange?
            </h2>
            <p className="text-muted-foreground mt-1">
              Here is who everyone is buying for.
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
            <Button 
              onClick={() => shuffleGame(code)}
              disabled={isShuffling}
              variant="outline"
              size="sm"
              data-testid="button-shuffle"
            >
              {isShuffling ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Shuffling...
                </>
              ) : (
                <>
                  <Shuffle className="w-4 h-4 mr-2" />
                  Reshuffle
                </>
              )}
            </Button>

            <Tabs value={view} onValueChange={(v) => setView(v as "cards" | "list")} className="w-full sm:w-auto">
              <TabsList className="grid w-full grid-cols-2 sm:w-[200px]">
                <TabsTrigger value="cards">
                  <Grid className="w-4 h-4 mr-2" />
                  Cards
                </TabsTrigger>
                <TabsTrigger value="list">
                  <List className="w-4 h-4 mr-2" />
                  List
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </div>

        <motion.div
          key={view}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          {view === "cards" ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {organizedAssignments.map((assignment, index) => (
                <AssignmentCard
                  key={assignment.giverId}
                  giverName={assignment.giverName}
                  giverId={assignment.giverId}
                  familyName={assignment.giverFamilyName ?? undefined}
                  restrictFamily={assignment.restrictFamily ?? false}
                  recipients={assignment.recipients}
                  index={index}
                  gameCode={code}
                />
              ))}
            </div>
          ) : (
            <ResultsTable assignments={organizedAssignments} />
          )}
        </motion.div>
      </main>
    </div>
  );
}
