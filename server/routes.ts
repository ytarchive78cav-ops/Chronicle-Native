import express, { type Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import multer from "multer";
import path from "path";
import fs from "fs";

const uploadsDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const upload = multer({ dest: uploadsDir });

async function seedDatabase() {
  try {
    const existingQuestions = await storage.getQuestions();
    if (existingQuestions.length === 0) {
      await storage.createQuestion({ text: "What brought you the most joy this month?", isCore: true, frequency: "monthly" });
      await storage.createQuestion({ text: "What was your biggest challenge, and how did you handle it?", isCore: true, frequency: "monthly" });
      await storage.createQuestion({ text: "What is a memory you want to preserve forever?", isCore: false, frequency: "monthly" });
      await storage.createQuestion({ text: "Who did you spend the most meaningful time with?", isCore: false, frequency: "monthly" });
      await storage.createQuestion({ text: "What did you learn about yourself?", isCore: false, frequency: "monthly" });
      await storage.createQuestion({ text: "How did your priorities shift this month?", isCore: false, frequency: "monthly" });
    }
  } catch (err) {
    console.error("Failed to seed database:", err);
  }
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  seedDatabase();

  app.use('/uploads', express.static(uploadsDir));

  app.get(api.users.get.path, async (req, res) => {
    const user = await storage.getUser(Number(req.params.id));
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  });

  app.patch(api.users.update.path, async (req, res) => {
    try {
      const input = api.users.update.input.parse(req.body);
      const user = await storage.updateUser(Number(req.params.id), input);
      res.json(user);
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
      throw err;
    }
  });

  app.get(api.questions.list.path, async (req, res) => {
    const questions = await storage.getQuestions();
    res.json(questions);
  });

  app.post(api.questions.create.path, async (req, res) => {
    try {
      const input = api.questions.create.input.parse(req.body);
      const question = await storage.createQuestion(input);
      res.status(201).json(question);
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
      throw err;
    }
  });

  app.delete(api.questions.delete.path, async (req, res) => {
    await storage.deleteQuestion(Number(req.params.id));
    res.status(204).end();
  });

  app.get(api.entries.list.path, async (req, res) => {
    const year = req.query.year ? Number(req.query.year) : undefined;
    const entries = await storage.getEntries(year);
    res.json(entries);
  });

  app.get(api.entries.get.path, async (req, res) => {
    const year = Number(req.params.year);
    const month = Number(req.params.month);
    const entry = await storage.getEntryByYearMonth(year, month);
    if (!entry) return res.status(404).json({ message: "Entry not found" });
    res.json(entry);
  });

  app.post(api.entries.create.path, async (req, res) => {
    try {
      const input = api.entries.create.input.parse(req.body);
      const entry = await storage.createEntry({ ...input, userId: 1 });
      res.status(201).json(entry);
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
      throw err;
    }
  });

  app.put(api.entries.update.path, async (req, res) => {
    try {
      const input = api.entries.update.input.parse(req.body);
      const entry = await storage.updateEntry(Number(req.params.id), input);
      res.json(entry);
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
      throw err;
    }
  });

  app.post(api.trips.create.path, async (req, res) => {
    try {
      const input = api.trips.create.input.parse(req.body);
      const trip = await storage.createTrip(input);
      res.status(201).json(trip);
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
      throw err;
    }
  });

  app.put(api.trips.update.path, async (req, res) => {
    try {
      const input = api.trips.update.input.parse(req.body);
      const trip = await storage.updateTrip(Number(req.params.id), input);
      res.json(trip);
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
      throw err;
    }
  });

  app.delete(api.trips.delete.path, async (req, res) => {
    await storage.deleteTrip(Number(req.params.id));
    res.status(204).end();
  });

  app.post(api.answers.save.path, async (req, res) => {
    try {
      const input = api.answers.save.input.parse(req.body);
      const answer = await storage.upsertAnswer(input);
      res.json(answer);
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
      throw err;
    }
  });

  app.get(api.reviews.get.path, async (req, res) => {
    const review = await storage.getYearlyReview(Number(req.params.year));
    if (!review) return res.status(404).json({ message: "Review not found" });
    res.json(review);
  });

  app.post(api.reviews.save.path, async (req, res) => {
    try {
      const input = api.reviews.save.input.parse(req.body);
      const review = await storage.upsertYearlyReview({ ...input, userId: 1 });
      res.json(review);
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
      throw err;
    }
  });

  app.post(api.upload.create.path, upload.single('file'), (req, res) => {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }
    const url = `/uploads/${req.file.filename}`;
    res.status(201).json({ url });
  });

  return httpServer;
}
