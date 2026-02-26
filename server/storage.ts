import { db } from "./db";
import {
  users, entries, trips, answers, yearlyReviews, questions,
  type Entry, type Trip, type Answer, type YearlyReview, type Question,
  type CreateEntryRequest, type UpdateEntryRequest,
  type CreateTripRequest, type UpdateTripRequest,
  type CreateAnswerRequest, type UpdateAnswerRequest,
  type CreateYearlyReviewRequest, type CreateQuestionRequest, type EntryResponse
} from "@shared/schema";
import { eq, and } from "drizzle-orm";

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  updateUser(id: number, updates: UpdateUserRequest): Promise<User>;
  
  getQuestions(): Promise<Question[]>;
  createQuestion(q: CreateQuestionRequest): Promise<Question>;
  deleteQuestion(id: number): Promise<void>;
  
  getEntries(year?: number): Promise<Entry[]>;
  getEntryByYearMonth(year: number, month: number): Promise<EntryResponse | undefined>;
  getLatestEntry(): Promise<Entry | undefined>;
  createEntry(entry: CreateEntryRequest): Promise<Entry>;
  updateEntry(id: number, updates: UpdateEntryRequest): Promise<Entry>;
  
  createTrip(trip: CreateTripRequest): Promise<Trip>;
  updateTrip(id: number, updates: UpdateTripRequest): Promise<Trip>;
  deleteTrip(id: number): Promise<void>;
  
  upsertAnswer(answer: CreateAnswerRequest): Promise<Answer>;
  
  getYearlyReview(year: number): Promise<YearlyReview | undefined>;
  upsertYearlyReview(review: CreateYearlyReviewRequest): Promise<YearlyReview>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number) {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async updateUser(id: number, updates: UpdateUserRequest) {
    const [updated] = await db.update(users).set(updates).where(eq(users.id, id)).returning();
    return updated;
  }
  
  async getQuestions() {
    return await db.select().from(questions);
  }
  async createQuestion(q: CreateQuestionRequest) {
    const [question] = await db.insert(questions).values(q).returning();
    return question;
  }
  async deleteQuestion(id: number) {
    await db.delete(questions).where(eq(questions.id, id));
  }

  async getEntries(year?: number) {
    if (year) {
      return await db.select().from(entries).where(eq(entries.year, year)).orderBy(entries.year, entries.month);
    }
    return await db.select().from(entries).orderBy(entries.year, entries.month);
  }

  async getEntryByYearMonth(year: number, month: number) {
    const [entry] = await db.select().from(entries).where(and(eq(entries.year, year), eq(entries.month, month)));
    if (!entry) return undefined;
    
    const entryTrips = await db.select().from(trips).where(eq(trips.entryId, entry.id));
    
    const entryAnswers = await db.select().from(answers).where(eq(answers.entryId, entry.id));
    const allQuestions = await this.getQuestions();
    
    const answersWithQuestions = entryAnswers.map(a => {
      const q = allQuestions.find(q => q.id === a.questionId);
      if (!q) return null;
      return { ...a, question: q };
    }).filter(Boolean) as (Answer & { question: Question })[];
    
    return {
      ...entry,
      trips: entryTrips,
      answers: answersWithQuestions
    };
  }

  async createEntry(entry: CreateEntryRequest) {
    const [created] = await db.insert(entries).values(entry).returning();
    return created;
  }

  async updateEntry(id: number, updates: UpdateEntryRequest) {
    const [updated] = await db.update(entries).set({...updates, updatedAt: new Date()}).where(eq(entries.id, id)).returning();
    return updated;
  }

  async createTrip(trip: CreateTripRequest) {
    const [created] = await db.insert(trips).values(trip).returning();
    return created;
  }
  async updateTrip(id: number, updates: UpdateTripRequest) {
    const [updated] = await db.update(trips).set(updates).where(eq(trips.id, id)).returning();
    return updated;
  }
  async deleteTrip(id: number) {
    await db.delete(trips).where(eq(trips.id, id));
  }

  async upsertAnswer(answer: CreateAnswerRequest) {
    const [existing] = await db.select().from(answers).where(and(eq(answers.entryId, answer.entryId), eq(answers.questionId, answer.questionId)));
    if (existing) {
      const [updated] = await db.update(answers).set({text: answer.text}).where(eq(answers.id, existing.id)).returning();
      return updated;
    }
    const [created] = await db.insert(answers).values(answer).returning();
    return created;
  }

  async getYearlyReview(year: number) {
    const [review] = await db.select().from(yearlyReviews).where(eq(yearlyReviews.year, year));
    return review;
  }

  async upsertYearlyReview(review: CreateYearlyReviewRequest) {
    const [existing] = await db.select().from(yearlyReviews).where(eq(yearlyReviews.year, review.year));
    if (existing) {
      const [updated] = await db.update(yearlyReviews).set(review).where(eq(yearlyReviews.id, existing.id)).returning();
      return updated;
    }
    const [created] = await db.insert(yearlyReviews).values(review).returning();
    return created;
  }
}

export const storage = new DatabaseStorage();
