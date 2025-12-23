import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.post(api.games.create.path, async (req, res) => {
    try {
      const input = api.games.create.input.parse(req.body);
      
      // Normalize to a flat list of names for duplicate validation
      const playerNames =
        "playerNames" in input && input.playerNames ? input.playerNames : [];
      const familyMembers =
        "families" in input && input.families
          ? input.families.flatMap((fam) => fam.members)
          : [];
      const individuals =
        "individuals" in input && input.individuals ? input.individuals : [];

      const allNames = [...playerNames, ...familyMembers, ...individuals];
      if (new Set(allNames).size !== allNames.length) {
        return res.status(400).json({ message: "Player names must be unique" });
      }

      const game = await storage.createGame(input);
      res.status(201).json({ code: game.code });
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.get(api.games.get.path, async (req, res) => {
    const code = req.params.code;
    const gameDetails = await storage.getGameByCode(code);
    
    if (!gameDetails) {
      return res.status(404).json({ message: "Game not found" });
    }

    res.json({
      game: { id: gameDetails.id, code: gameDetails.code, createdAt: gameDetails.createdAt },
      players: gameDetails.players,
      families: gameDetails.families,
      assignments: gameDetails.assignments
    });
  });

  app.put(api.games.shuffle.path, async (req, res) => {
    const code = req.params.code;
    const gameDetails = await storage.shuffleGame(code);
    
    if (!gameDetails) {
      return res.status(404).json({ message: "Game not found" });
    }

    res.json({
      game: { id: gameDetails.id, code: gameDetails.code, createdAt: gameDetails.createdAt },
      players: gameDetails.players,
      families: gameDetails.families,
      assignments: gameDetails.assignments
    });
  });

  app.put(api.players.update.path, async (req, res) => {
    try {
      const { code, id } = req.params;
      const input = api.players.update.input.parse(req.body);

      if (input.name === undefined && input.restrictFamily === undefined) {
        return res.status(400).json({
          message: "Provide a name or restriction update",
        });
      }
      
      const gameDetails = await storage.updatePlayer(code, Number(id), {
        newName: input.name,
        restrictFamily: input.restrictFamily,
      });
      
      if (!gameDetails) {
        return res.status(404).json({ message: "Game or player not found" });
      }

      res.json({
        game: { id: gameDetails.id, code: gameDetails.code, createdAt: gameDetails.createdAt },
        players: gameDetails.players,
        families: gameDetails.families,
        assignments: gameDetails.assignments
      });
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  return httpServer;
}
