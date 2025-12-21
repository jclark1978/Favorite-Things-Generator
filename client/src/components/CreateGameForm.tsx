import { useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, Plus, Trash2, Users, ArrowRight, Gift } from "lucide-react";
import { useCreateGame } from "@/hooks/use-games";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

const MIN_PLAYERS = 6;
const MAX_PLAYERS = 20;

// Schema for the player names form
const formSchema = z.object({
  players: z.array(
    z.object({
      name: z.string().min(1, "Name is required"),
    })
  ).min(MIN_PLAYERS, `At least ${MIN_PLAYERS} players are required`),
});

type FormValues = z.infer<typeof formSchema>;

export function CreateGameForm() {
  const [, setLocation] = useLocation();
  const createGame = useCreateGame();
  const [step, setStep] = useState<"count" | "names">("count");
  const [playerCount, setPlayerCount] = useState<number>(MIN_PLAYERS);

  const { control, register, handleSubmit, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      players: Array(MIN_PLAYERS).fill({ name: "" }),
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "players",
  });

  const handleCountSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Adjust the fields array to match the requested count
    const currentLength = fields.length;
    if (playerCount > currentLength) {
      for (let i = 0; i < playerCount - currentLength; i++) {
        append({ name: "" });
      }
    } else if (playerCount < currentLength) {
      for (let i = currentLength - 1; i >= playerCount; i--) {
        remove(i);
      }
    }
    setStep("names");
  };

  const onSubmit = (data: FormValues) => {
    const playerNames = data.players.map(p => p.name);
    createGame.mutate({ playerNames }, {
      onSuccess: (data) => {
        setLocation(`/game/${data.code}`);
      }
    });
  };

  return (
    <Card className="w-full max-w-2xl mx-auto border-none shadow-xl bg-white/80 backdrop-blur-sm overflow-hidden">
      <div className="h-2 w-full bg-gradient-to-r from-primary to-secondary" />
      
      <AnimatePresence mode="wait">
        {step === "count" ? (
          <motion.div
            key="step-count"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ duration: 0.3 }}
          >
            <CardHeader className="text-center pb-2">
              <div className="mx-auto bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mb-4">
                <Users className="w-8 h-8 text-primary" />
              </div>
              <CardTitle className="text-3xl">How many participants?</CardTitle>
              <CardDescription className="text-lg mt-2">
                We need at least 6 people to make the 5-favorite-things circle work perfectly.
              </CardDescription>
            </CardHeader>

            <CardContent className="pt-6">
              <form onSubmit={handleCountSubmit} className="space-y-8">
                <div className="flex flex-col items-center space-y-4">
                  <div className="flex items-center space-x-4">
                    <Button 
                      type="button" 
                      variant="outline" 
                      size="icon"
                      className="h-12 w-12 rounded-full border-2"
                      onClick={() => setPlayerCount(Math.max(MIN_PLAYERS, playerCount - 1))}
                      disabled={playerCount <= MIN_PLAYERS}
                    >
                      -
                    </Button>
                    <div className="text-5xl font-display font-bold text-primary w-24 text-center">
                      {playerCount}
                    </div>
                    <Button 
                      type="button" 
                      variant="outline" 
                      size="icon"
                      className="h-12 w-12 rounded-full border-2"
                      onClick={() => setPlayerCount(Math.min(MAX_PLAYERS, playerCount + 1))}
                      disabled={playerCount >= MAX_PLAYERS}
                    >
                      +
                    </Button>
                  </div>
                  <p className="text-sm text-muted-foreground font-medium">
                    {playerCount < MIN_PLAYERS ? "Minimum 6 players required" : "Players"}
                  </p>
                </div>

                <Button 
                  type="submit" 
                  className="w-full text-lg h-14 rounded-xl group"
                >
                  Next: Enter Names
                  <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Button>
              </form>
            </CardContent>
          </motion.div>
        ) : (
          <motion.div
            key="step-names"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            <CardHeader className="text-center pb-2">
              <div className="mx-auto bg-secondary/10 w-16 h-16 rounded-full flex items-center justify-center mb-4">
                <Gift className="w-8 h-8 text-secondary" />
              </div>
              <CardTitle className="text-3xl">Who is participating?</CardTitle>
              <CardDescription>
                Enter the names of all {fields.length} people joining the exchange.
              </CardDescription>
            </CardHeader>
            
            <CardContent>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[400px] overflow-y-auto p-1 custom-scrollbar">
                  {fields.map((field, index) => (
                    <motion.div 
                      key={field.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <Label htmlFor={`players.${index}.name`} className="sr-only">Player {index + 1}</Label>
                      <div className="relative">
                        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground/50 font-mono text-sm">
                          {(index + 1).toString().padStart(2, '0')}
                        </div>
                        <Input
                          {...register(`players.${index}.name`)}
                          placeholder={`Player ${index + 1} Name`}
                          className={cn(
                            "pl-10 h-12 bg-muted/30 border-muted-foreground/20 focus:bg-background transition-all",
                            errors.players?.[index]?.name && "border-destructive focus-visible:ring-destructive"
                          )}
                        />
                      </div>
                    </motion.div>
                  ))}
                </div>

                <div className="flex gap-3 pt-4">
                  <Button 
                    type="button" 
                    variant="ghost" 
                    onClick={() => setStep("count")}
                    className="h-14 px-6"
                  >
                    Back
                  </Button>
                  <Button 
                    type="submit" 
                    className="flex-1 text-lg h-14 rounded-xl shadow-lg shadow-primary/20"
                    disabled={createGame.isPending}
                  >
                    {createGame.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                        Generating Magic...
                      </>
                    ) : (
                      "Generate Assignments"
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
}
