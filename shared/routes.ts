import { z } from 'zod';
import { 
  insertEntrySchema, insertTripSchema, insertAnswerSchema, insertYearlyReviewSchema, insertQuestionSchema, insertUserSchema,
  entries, trips, answers, yearlyReviews, questions, users
} from './schema';

export const errorSchemas = {
  validation: z.object({ message: z.string(), field: z.string().optional() }),
  notFound: z.object({ message: z.string() }),
  internal: z.object({ message: z.string() }),
};

export const api = {
  users: {
    get: {
      method: 'GET' as const,
      path: '/api/users/:id' as const,
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        404: errorSchemas.notFound,
      }
    },
    update: {
      method: 'PATCH' as const,
      path: '/api/users/:id' as const,
      input: insertUserSchema.partial(),
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        404: errorSchemas.notFound,
      }
    }
  },
  questions: {
    list: {
      method: 'GET' as const,
      path: '/api/questions' as const,
      responses: {
        200: z.array(z.custom<typeof questions.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/questions' as const,
      input: insertQuestionSchema,
      responses: {
        201: z.custom<typeof questions.$inferSelect>(),
      }
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/questions/:id' as const,
      responses: {
        204: z.void(),
      }
    }
  },
  entries: {
    list: {
      method: 'GET' as const,
      path: '/api/entries' as const,
      input: z.object({ year: z.coerce.number().optional() }).optional(),
      responses: { 200: z.array(z.custom<typeof entries.$inferSelect>()) },
    },
    get: {
      method: 'GET' as const,
      path: '/api/entries/:year/:month' as const,
      responses: {
        200: z.any(), // Actually returns EntryResponse
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/entries' as const,
      input: insertEntrySchema,
      responses: { 201: z.custom<typeof entries.$inferSelect>() },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/entries/:id' as const,
      input: insertEntrySchema.partial(),
      responses: { 200: z.custom<typeof entries.$inferSelect>(), 404: errorSchemas.notFound },
    }
  },
  trips: {
    create: {
      method: 'POST' as const,
      path: '/api/trips' as const,
      input: insertTripSchema,
      responses: { 201: z.custom<typeof trips.$inferSelect>() },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/trips/:id' as const,
      input: insertTripSchema.partial(),
      responses: { 200: z.custom<typeof trips.$inferSelect>() }
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/trips/:id' as const,
      responses: { 204: z.void() }
    }
  },
  answers: {
    save: {
      method: 'POST' as const,
      path: '/api/answers' as const,
      input: insertAnswerSchema,
      responses: { 200: z.custom<typeof answers.$inferSelect>() },
    }
  },
  reviews: {
    get: {
      method: 'GET' as const,
      path: '/api/reviews/:year' as const,
      responses: { 200: z.custom<typeof yearlyReviews.$inferSelect>(), 404: errorSchemas.notFound },
    },
    save: {
      method: 'POST' as const,
      path: '/api/reviews' as const,
      input: insertYearlyReviewSchema,
      responses: { 200: z.custom<typeof yearlyReviews.$inferSelect>() },
    }
  },
  upload: {
    create: {
      method: 'POST' as const,
      path: '/api/upload' as const,
      responses: { 201: z.object({ url: z.string() }) },
    }
  }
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
