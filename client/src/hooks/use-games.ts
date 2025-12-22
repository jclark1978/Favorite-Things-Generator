import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";

type CreateGameInput = z.infer<typeof api.games.create.input>;
type GameResponse = z.infer<typeof api.games.get.responses[200]>;

export function useGame(code: string) {
  return useQuery({
    queryKey: [api.games.get.path, code],
    queryFn: async () => {
      const url = buildUrl(api.games.get.path, { code });
      const res = await fetch(url);
      
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch game");
      
      return api.games.get.responses[200].parse(await res.json());
    },
    enabled: !!code,
  });
}

export function useCreateGame() {
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: async (data: CreateGameInput) => {
      const res = await fetch(api.games.create.path, {
        method: api.games.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        if (res.status === 400) {
          const error = api.games.create.responses[400].parse(await res.json());
          throw new Error(error.message);
        }
        throw new Error("Failed to create game");
      }

      return api.games.create.responses[201].parse(await res.json());
    },
    onError: (error) => {
      toast({
        title: "Error creating game",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}

export function useShuffleGame() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (code: string) => {
      const url = buildUrl(api.games.shuffle.path, { code });
      const res = await fetch(url, {
        method: api.games.shuffle.method,
      });

      if (!res.ok) {
        if (res.status === 404) {
          throw new Error("Game not found");
        }
        throw new Error("Failed to shuffle game");
      }

      return api.games.shuffle.responses[200].parse(await res.json());
    },
    onSuccess: (_, code) => {
      queryClient.invalidateQueries({ queryKey: [api.games.get.path, code] });
      toast({
        title: "Shuffled!",
        description: "Recipients have been reshuffled.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error shuffling",
        description: error instanceof Error ? error.message : "Failed to shuffle recipients",
        variant: "destructive",
      });
    },
  });
}
