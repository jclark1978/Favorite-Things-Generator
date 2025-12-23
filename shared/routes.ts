import { z } from 'zod';
import { games, players, assignments, families } from './schema';

const familyInput = z.object({
  name: z.string().min(1),
  members: z.array(z.string().min(1)).min(1),
});

const createInput = z
  .object({
    playerNames: z.array(z.string().min(1)).optional(),
    families: z.array(familyInput).optional(),
    individuals: z.array(z.string().min(1)).optional(),
  })
  .superRefine((data, ctx) => {
    const totalFromFlat = data.playerNames?.length ?? 0;
    const totalFromFamilies = (data.families ?? []).reduce(
      (acc, fam) => acc + fam.members.length,
      0,
    );
    const totalIndividuals = data.individuals?.length ?? 0;
    const total = totalFromFlat + totalFromFamilies + totalIndividuals;

    if (total === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Add at least one participant",
        path: ["playerNames"],
      });
    }

    if (total < 6) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "At least 6 participants are required for the 5-recipient rule.",
        path: ["playerNames"],
      });
    }
  });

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
      input: createInput,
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
          families: z.array(z.custom<typeof families.$inferSelect>()),
          assignments: z.array(z.object({
            id: z.number(),
            gameId: z.number(),
            giverId: z.number(),
            receiverId: z.number(),
            giverName: z.string(),
            receiverName: z.string(),
            giverFamilyId: z.number().nullable().optional(),
            receiverFamilyId: z.number().nullable().optional(),
            giverFamilyName: z.string().nullable().optional(),
            receiverFamilyName: z.string().nullable().optional(),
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
          families: z.array(z.custom<typeof families.$inferSelect>()),
          assignments: z.array(z.object({
            id: z.number(),
            gameId: z.number(),
            giverId: z.number(),
            receiverId: z.number(),
            giverName: z.string(),
            receiverName: z.string(),
            giverFamilyId: z.number().nullable().optional(),
            receiverFamilyId: z.number().nullable().optional(),
            giverFamilyName: z.string().nullable().optional(),
            receiverFamilyName: z.string().nullable().optional(),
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
        name: z.string().min(1).optional(),
        restrictFamily: z.boolean().optional(),
      }),
      responses: {
        200: z.object({
          game: z.custom<typeof games.$inferSelect>(),
          players: z.array(z.custom<typeof players.$inferSelect>()),
          families: z.array(z.custom<typeof families.$inferSelect>()),
          assignments: z.array(z.object({
            id: z.number(),
            gameId: z.number(),
            giverId: z.number(),
            receiverId: z.number(),
            giverName: z.string(),
            receiverName: z.string(),
            giverFamilyId: z.number().nullable().optional(),
            receiverFamilyId: z.number().nullable().optional(),
            giverFamilyName: z.string().nullable().optional(),
            receiverFamilyName: z.string().nullable().optional(),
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
