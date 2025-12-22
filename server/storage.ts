import { 
  games, players, assignments, 
  type Game, type Player, type Assignment, 
  type CreateGameRequest 
} from "@shared/schema";
import { nanoid } from "nanoid";

export interface IStorage {
  createGame(playerNames: string[]): Promise<Game>;
  getGameByCode(code: string): Promise<(Game & { players: Player[], assignments: (Assignment & { giverName: string, receiverName: string })[] }) | undefined>;
  shuffleGame(code: string): Promise<(Game & { players: Player[], assignments: (Assignment & { giverName: string, receiverName: string })[] }) | undefined>;
  updatePlayer(code: string, playerId: number, newName: string): Promise<(Game & { players: Player[], assignments: (Assignment & { giverName: string, receiverName: string })[] }) | undefined>;
}

export class MemStorage implements IStorage {
  private games: Map<number, Game>;
  private players: Map<number, Player>;
  private assignments: Map<number, Assignment>;
  private gameCodeIndex: Map<string, number>;
  
  private gameIdCounter = 1;
  private playerIdCounter = 1;
  private assignmentIdCounter = 1;

  constructor() {
    this.games = new Map();
    this.players = new Map();
    this.assignments = new Map();
    this.gameCodeIndex = new Map();
  }

  async createGame(playerNames: string[]): Promise<Game> {
    const gameId = this.gameIdCounter++;
    const code = nanoid(6).toUpperCase();
    
    const game: Game = {
      id: gameId,
      code,
      createdAt: new Date(),
    };

    this.games.set(gameId, game);
    this.gameCodeIndex.set(code, gameId);

    // Create Players
    const createdPlayers: Player[] = [];
    for (const name of playerNames) {
      const player: Player = {
        id: this.playerIdCounter++,
        gameId,
        name,
      };
      this.players.set(player.id, player);
      createdPlayers.push(player);
    }

    // Generate Assignments (Circular Shuffle)
    // 1. Shuffle players
    const shuffled = [...createdPlayers].sort(() => Math.random() - 0.5);
    const N = shuffled.length;

    // 2. Assign next 5
    for (let i = 0; i < N; i++) {
      const giver = shuffled[i];
      
      for (let j = 1; j <= 5; j++) {
        const receiverIndex = (i + j) % N;
        const receiver = shuffled[receiverIndex];
        
        const assignment: Assignment = {
          id: this.assignmentIdCounter++,
          gameId,
          giverId: giver.id,
          receiverId: receiver.id,
        };
        this.assignments.set(assignment.id, assignment);
      }
    }

    return game;
  }

  async getGameByCode(code: string) {
    const gameId = this.gameCodeIndex.get(code);
    if (!gameId) return undefined;

    const game = this.games.get(gameId);
    if (!game) return undefined;

    const gamePlayers = Array.from(this.players.values()).filter(p => p.gameId === gameId);
    const gameAssignments = Array.from(this.assignments.values()).filter(a => a.gameId === gameId);

    // Enrich assignments with names
    const enrichedAssignments = gameAssignments.map(a => {
      const giver = this.players.get(a.giverId);
      const receiver = this.players.get(a.receiverId);
      return {
        ...a,
        giverName: giver?.name || "Unknown",
        receiverName: receiver?.name || "Unknown",
      };
    });

    return {
      ...game,
      players: gamePlayers,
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

    // Generate new assignments (Circular Shuffle)
    const shuffled = [...gamePlayers].sort(() => Math.random() - 0.5);
    const N = shuffled.length;

    for (let i = 0; i < N; i++) {
      const giver = shuffled[i];
      
      for (let j = 1; j <= 5; j++) {
        const receiverIndex = (i + j) % N;
        const receiver = shuffled[receiverIndex];
        
        const assignment: Assignment = {
          id: this.assignmentIdCounter++,
          gameId,
          giverId: giver.id,
          receiverId: receiver.id,
        };
        this.assignments.set(assignment.id, assignment);
      }
    }

    // Return updated game data
    const gameAssignments = Array.from(this.assignments.values()).filter(a => a.gameId === gameId);

    const enrichedAssignments = gameAssignments.map(a => {
      const giver = this.players.get(a.giverId);
      const receiver = this.players.get(a.receiverId);
      return {
        ...a,
        giverName: giver?.name || "Unknown",
        receiverName: receiver?.name || "Unknown",
      };
    });

    return {
      ...game,
      players: gamePlayers,
      assignments: enrichedAssignments,
    };
  }

  async updatePlayer(code: string, playerId: number, newName: string) {
    const gameId = this.gameCodeIndex.get(code);
    if (!gameId) return undefined;

    const game = this.games.get(gameId);
    if (!game) return undefined;

    // Find and update the player
    const player = this.players.get(playerId);
    if (!player || player.gameId !== gameId) return undefined;

    player.name = newName;

    // Return updated game data
    const gamePlayers = Array.from(this.players.values()).filter(p => p.gameId === gameId);
    const gameAssignments = Array.from(this.assignments.values()).filter(a => a.gameId === gameId);

    const enrichedAssignments = gameAssignments.map(a => {
      const giver = this.players.get(a.giverId);
      const receiver = this.players.get(a.receiverId);
      return {
        ...a,
        giverName: giver?.name || "Unknown",
        receiverName: receiver?.name || "Unknown",
      };
    });

    return {
      ...game,
      players: gamePlayers,
      assignments: enrichedAssignments,
    };
  }
}

export const storage = new MemStorage();
