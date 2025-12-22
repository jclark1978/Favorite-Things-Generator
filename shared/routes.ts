import { z } from 'zod';
import { games, players, assignments } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  games: {
    create: {
      method: 'POST' as const,
      path: '/api/games',
      input: z.object({
        playerNames: z.array(z.string().min(1)).min(6, "At least 6 players are required for the 5-recipient rule."),
      }),
      responses: {
        201: z.object({
          code: z.string(),
        }),
        400: errorSchemas.validation,
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/games/:code',
      responses: {
        200: z.object({
          game: z.custom<typeof games.$inferSelect>(),
          players: z.array(z.custom<typeof players.$inferSelect>()),
          assignments: z.array(z.object({
            id: z.number(),
            gameId: z.number(),
            giverId: z.number(),
            receiverId: z.number(),
            giverName: z.string(),
            receiverName: z.string(),
          })),
        }),
        404: errorSchemas.notFound,
      },
    },
    shuffle: {
      method: 'PUT' as const,
      path: '/api/games/:code/shuffle',
      responses: {
        200: z.object({
          game: z.custom<typeof games.$inferSelect>(),
          players: z.array(z.custom<typeof players.$inferSelect>()),
          assignments: z.array(z.object({
            id: z.number(),
            gameId: z.number(),
            giverId: z.number(),
            receiverId: z.number(),
            giverName: z.string(),
            receiverName: z.string(),
          })),
        }),
        404: errorSchemas.notFound,
      },
    },
  },
  players: {
    update: {
      method: 'PUT' as const,
      path: '/api/games/:code/players/:id',
      input: z.object({
        name: z.string().min(1),
      }),
      responses: {
        200: z.object({
          game: z.custom<typeof games.$inferSelect>(),
          players: z.array(z.custom<typeof players.$inferSelect>()),
          assignments: z.array(z.object({
            id: z.number(),
            gameId: z.number(),
            giverId: z.number(),
            receiverId: z.number(),
            giverName: z.string(),
            receiverName: z.string(),
          })),
        }),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
