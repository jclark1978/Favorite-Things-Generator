import { pgTable, text, serial, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// === TABLE DEFINITIONS ===
export const games = pgTable("games", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(), // Random unique code for the session
  createdAt: timestamp("created_at").defaultNow(),
});

export const players = pgTable("players", {
  id: serial("id").primaryKey(),
  gameId: integer("game_id").notNull(),
  name: text("name").notNull(),
});

export const assignments = pgTable("assignments", {
  id: serial("id").primaryKey(),
  gameId: integer("game_id").notNull(),
  giverId: integer("giver_id").notNull(),
  receiverId: integer("receiver_id").notNull(),
});

// === RELATIONS ===
export const gamesRelations = relations(games, ({ many }) => ({
  players: many(players),
  assignments: many(assignments),
}));

export const playersRelations = relations(players, ({ one }) => ({
  game: one(games, { fields: [players.gameId], references: [games.id] }),
}));

export const assignmentsRelations = relations(assignments, ({ one }) => ({
  game: one(games, { fields: [assignments.gameId], references: [games.id] }),
  giver: one(players, { fields: [assignments.giverId], references: [players.id], relationName: "giving" }),
  receiver: one(players, { fields: [assignments.receiverId], references: [players.id], relationName: "receiving" }),
}));

// === SCHEMAS ===
export const insertGameSchema = createInsertSchema(games).omit({ id: true, createdAt: true });
export const insertPlayerSchema = createInsertSchema(players).omit({ id: true });
export const insertAssignmentSchema = createInsertSchema(assignments).omit({ id: true });

// === TYPES ===
export type Game = typeof games.$inferSelect;
export type Player = typeof players.$inferSelect;
export type Assignment = typeof assignments.$inferSelect;

export type CreateGameRequest = {
  playerNames: string[];
};

export type GameDetailsResponse = {
  game: Game;
  players: Player[];
  assignments: (Assignment & { 
    giverName: string; 
    receiverName: string; 
  })[];
};
