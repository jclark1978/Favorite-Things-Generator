import { 
  games, players, assignments,
  type Game, type Player, type Assignment, type Family,
  type CreateGameRequest 
} from "@shared/schema";
import { nanoid } from "nanoid";

export interface IStorage {
  createGame(input: CreateGameRequest): Promise<Game>;
  getGameByCode(code: string): Promise<(Game & { players: Player[], families: Family[], assignments: (Assignment & { giverName: string, receiverName: string, giverFamilyId?: number | null, receiverFamilyId?: number | null, giverFamilyName?: string | null, receiverFamilyName?: string | null })[] }) | undefined>;
  shuffleGame(code: string): Promise<(Game & { players: Player[], families: Family[], assignments: (Assignment & { giverName: string, receiverName: string, giverFamilyId?: number | null, receiverFamilyId?: number | null, giverFamilyName?: string | null, receiverFamilyName?: string | null })[] }) | undefined>;
  updatePlayer(code: string, playerId: number, updates: { newName?: string; restrictFamily?: boolean }): Promise<(Game & { players: Player[], families: Family[], assignments: (Assignment & { giverName: string, receiverName: string, giverFamilyId?: number | null, receiverFamilyId?: number | null, giverFamilyName?: string | null, receiverFamilyName?: string | null })[] }) | undefined>;
}

export class MemStorage implements IStorage {
  private games: Map<number, Game>;
  private players: Map<number, Player>;
  private assignments: Map<number, Assignment>;
  private families: Map<number, Family>;
  private gameCodeIndex: Map<string, number>;
  
  private gameIdCounter = 1;
  private playerIdCounter = 1;
  private assignmentIdCounter = 1;
  private familyIdCounter = 1;

  constructor() {
    this.games = new Map();
    this.players = new Map();
    this.assignments = new Map();
    this.families = new Map();
    this.gameCodeIndex = new Map();
  }

  async createGame(input: CreateGameRequest): Promise<Game> {
    const gameId = this.gameIdCounter++;
    const code = nanoid(6).toUpperCase();
    
    const game: Game = {
      id: gameId,
      code,
      createdAt: new Date(),
    };

    this.games.set(gameId, game);
    this.gameCodeIndex.set(code, gameId);

    // Build families and players from the input payload
    const familyPayload = "families" in input && input.families ? input.families : [];
    const individualNames =
      "individuals" in input && input.individuals
        ? input.individuals
        : "playerNames" in input && input.playerNames
          ? input.playerNames
          : [];

    for (const fam of familyPayload) {
      const familyId = this.familyIdCounter++;
      const family: Family = {
        id: familyId,
        gameId,
        name: fam.name,
      };
      this.families.set(familyId, family);

      for (const member of fam.members) {
        const player: Player = {
          id: this.playerIdCounter++,
          gameId,
          name: member,
          familyId,
          familyName: fam.name,
          restrictFamily: false,
        };
        this.players.set(player.id, player);
      }
    }

    for (const name of individualNames) {
      const player: Player = {
        id: this.playerIdCounter++,
        gameId,
        name,
        familyId: null,
        familyName: null,
        restrictFamily: false,
      };
      this.players.set(player.id, player);
    }

    // Generate Assignments (family-aware shuffle)
    const createdPlayers = Array.from(this.players.values()).filter((p) => p.gameId === gameId);
    await this.generateAssignments(gameId, createdPlayers);

    return game;
  }

  async getGameByCode(code: string) {
    const gameId = this.gameCodeIndex.get(code);
    if (!gameId) return undefined;

    const game = this.games.get(gameId);
    if (!game) return undefined;

    const gamePlayers = Array.from(this.players.values()).filter(p => p.gameId === gameId);
    const gameAssignments = Array.from(this.assignments.values()).filter(a => a.gameId === gameId);
    const gameFamilies = Array.from(this.families.values()).filter((f) => f.gameId === gameId);

    // Enrich assignments with names and family context
    const enrichedAssignments = gameAssignments.map(a => {
      const giver = this.players.get(a.giverId);
      const receiver = this.players.get(a.receiverId);
      return {
        ...a,
        giverName: giver?.name || "Unknown",
        receiverName: receiver?.name || "Unknown",
        giverFamilyId: giver?.familyId ?? null,
        receiverFamilyId: receiver?.familyId ?? null,
        giverFamilyName: giver?.familyName ?? null,
        receiverFamilyName: receiver?.familyName ?? null,
      };
    });

    return {
      ...game,
      players: gamePlayers,
      families: gameFamilies,
      assignments: enrichedAssignments,
    };
  }

  async shuffleGame(code: string) {
    const gameId = this.gameCodeIndex.get(code);
    if (!gameId) return undefined;

    const game = this.games.get(gameId);
    if (!game) return undefined;

    // Get players for this game
    const gamePlayers = Array.from(this.players.values()).filter(p => p.gameId === gameId);
    
    // Delete old assignments for this game
    const oldAssignmentIds = Array.from(this.assignments.entries())
      .filter(([_, a]) => a.gameId === gameId)
      .map(([id]) => id);
    
    oldAssignmentIds.forEach(id => this.assignments.delete(id));

    await this.generateAssignments(gameId, gamePlayers);

    // Return updated game data
    const gameAssignments = Array.from(this.assignments.values()).filter(a => a.gameId === gameId);
    const gameFamilies = Array.from(this.families.values()).filter((f) => f.gameId === gameId);

    const enrichedAssignments = gameAssignments.map(a => {
      const giver = this.players.get(a.giverId);
      const receiver = this.players.get(a.receiverId);
      return {
        ...a,
        giverName: giver?.name || "Unknown",
        receiverName: receiver?.name || "Unknown",
        giverFamilyId: giver?.familyId ?? null,
        receiverFamilyId: receiver?.familyId ?? null,
        giverFamilyName: giver?.familyName ?? null,
        receiverFamilyName: receiver?.familyName ?? null,
      };
    });

    return {
      ...game,
      players: gamePlayers,
      families: gameFamilies,
      assignments: enrichedAssignments,
    };
  }

  async updatePlayer(code: string, playerId: number, updates: { newName?: string; restrictFamily?: boolean }) {
    const gameId = this.gameCodeIndex.get(code);
    if (!gameId) return undefined;

    const game = this.games.get(gameId);
    if (!game) return undefined;

    // Find and update the player
    const player = this.players.get(playerId);
    if (!player || player.gameId !== gameId) return undefined;

    if (updates.newName !== undefined) {
      player.name = updates.newName;
    }

    if (updates.restrictFamily !== undefined) {
      player.restrictFamily = updates.restrictFamily;
    }

    // Rebuild assignments to reflect new names or restrictions
    const gamePlayers = Array.from(this.players.values()).filter(p => p.gameId === gameId);
    const oldAssignmentIds = Array.from(this.assignments.entries())
      .filter(([_, a]) => a.gameId === gameId)
      .map(([id]) => id);
    oldAssignmentIds.forEach(id => this.assignments.delete(id));
    await this.generateAssignments(gameId, gamePlayers);

    const gameAssignments = Array.from(this.assignments.values()).filter(a => a.gameId === gameId);
    const gameFamilies = Array.from(this.families.values()).filter((f) => f.gameId === gameId);

    const enrichedAssignments = gameAssignments.map(a => {
      const giver = this.players.get(a.giverId);
      const receiver = this.players.get(a.receiverId);
      return {
        ...a,
        giverName: giver?.name || "Unknown",
        receiverName: receiver?.name || "Unknown",
        giverFamilyId: giver?.familyId ?? null,
        receiverFamilyId: receiver?.familyId ?? null,
        giverFamilyName: giver?.familyName ?? null,
        receiverFamilyName: receiver?.familyName ?? null,
      };
    });

    return {
      ...game,
      players: gamePlayers,
      families: gameFamilies,
      assignments: enrichedAssignments,
    };
  }

  private async generateAssignments(gameId: number, gamePlayers: Player[]) {
    const attempts = 30;
    const requiredRecipients = 5;

    for (let attempt = 0; attempt < attempts; attempt++) {
      const shuffled = [...gamePlayers].sort(() => Math.random() - 0.5);
      const tempAssignments: Assignment[] = [];
      let failed = false;

      for (let i = 0; i < shuffled.length; i++) {
        const giver = shuffled[i];
        const usedFamilies = new Set<number>();
        const recipients: Player[] = [];

        for (let offset = 1; offset < shuffled.length && recipients.length < requiredRecipients; offset++) {
          const receiver = shuffled[(i + offset) % shuffled.length];

          if (giver.restrictFamily && receiver.familyId && usedFamilies.has(receiver.familyId)) {
            continue;
          }

          recipients.push(receiver);
          if (giver.restrictFamily && receiver.familyId) {
            usedFamilies.add(receiver.familyId);
          }
        }

        if (recipients.length < requiredRecipients) {
          failed = true;
          break;
        }

        for (const receiver of recipients) {
          tempAssignments.push({
            id: this.assignmentIdCounter++,
            gameId,
            giverId: giver.id,
            receiverId: receiver.id,
          });
        }
      }

      if (!failed) {
        tempAssignments.forEach((a) => this.assignments.set(a.id, a));
        return;
      }
    }

    throw new Error("Unable to generate assignments respecting family restrictions.");
  }
}

export const storage = new MemStorage();
