import { pgTable, text, serial, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  birthday: timestamp("birthday"),
  startingYear: integer("starting_year"),
  valuesList: text("values_list").array(),
});

export const entries = pgTable("entries", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  year: integer("year").notNull(),
  month: integer("month").notNull(),
  topPhotoUrl: text("top_photo_url"),
  primaryValue: text("primary_value"),
  livingLocation: text("living_location"),
  schoolWork: text("school_work"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const trips = pgTable("trips", {
  id: serial("id").primaryKey(),
  entryId: integer("entry_id").notNull(),
  place: text("place").notNull(),
  datesDesc: text("dates_desc"),
  description: text("description"),
  photoUrls: text("photo_urls").array(),
});

export const questions = pgTable("questions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id"), // Custom questions for users
  text: text("text").notNull(),
  isCore: boolean("is_core").default(false).notNull(),
  frequency: text("frequency").default('monthly').notNull(),
});

export const answers = pgTable("answers", {
  id: serial("id").primaryKey(),
  entryId: integer("entry_id").notNull(),
  questionId: integer("question_id").notNull(),
  text: text("text").notNull(),
});

export const yearlyReviews = pgTable("yearly_reviews", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  year: integer("year").notNull(),
  favoriteMonth: integer("favorite_month"),
  favoriteMonthReason: text("favorite_month_reason"),
  title: text("title"),
  intention: text("intention"),
  lessonsLearned: text("lessons_learned"),
});

// Zod schemas
export const insertUserSchema = createInsertSchema(users).omit({ id: true });
export const insertEntrySchema = createInsertSchema(entries).omit({ id: true, createdAt: true, updatedAt: true });
export const insertTripSchema = createInsertSchema(trips).omit({ id: true });
export const insertQuestionSchema = createInsertSchema(questions).omit({ id: true });
export const insertAnswerSchema = createInsertSchema(answers).omit({ id: true });
export const insertYearlyReviewSchema = createInsertSchema(yearlyReviews).omit({ id: true });

// Types
export type User = typeof users.$inferSelect;
export type Entry = typeof entries.$inferSelect;
export type Trip = typeof trips.$inferSelect;
export type Question = typeof questions.$inferSelect;
export type Answer = typeof answers.$inferSelect;
export type YearlyReview = typeof yearlyReviews.$inferSelect;

export type CreateUserRequest = z.infer<typeof insertUserSchema>;
export type UpdateUserRequest = Partial<CreateUserRequest>;

export type CreateEntryRequest = z.infer<typeof insertEntrySchema>;
export type UpdateEntryRequest = Partial<CreateEntryRequest>;

export type CreateTripRequest = z.infer<typeof insertTripSchema>;
export type UpdateTripRequest = Partial<CreateTripRequest>;

export type CreateAnswerRequest = z.infer<typeof insertAnswerSchema>;
export type UpdateAnswerRequest = Partial<CreateAnswerRequest>;

export type CreateYearlyReviewRequest = z.infer<typeof insertYearlyReviewSchema>;
export type UpdateYearlyReviewRequest = Partial<CreateYearlyReviewRequest>;

export type CreateQuestionRequest = z.infer<typeof insertQuestionSchema>;

export interface EntryResponse extends Entry {
  trips: Trip[];
  answers: (Answer & { question: Question })[];
}
