import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { z } from "zod";
import { insertProgressSchema, insertCodeExecutionSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Language routes
  app.get('/api/languages', async (req, res) => {
    try {
      const languages = await storage.getLanguages();
      res.json(languages);
    } catch (error) {
      console.error("Error fetching languages:", error);
      res.status(500).json({ message: "Failed to fetch languages" });
    }
  });

  app.get('/api/languages/:id', async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid language ID" });
      }
      
      const language = await storage.getLanguage(id);
      if (!language) {
        return res.status(404).json({ message: "Language not found" });
      }
      
      res.json(language);
    } catch (error) {
      console.error("Error fetching language:", error);
      res.status(500).json({ message: "Failed to fetch language" });
    }
  });

  // Lesson routes
  app.get('/api/languages/:languageId/lessons', async (req, res) => {
    try {
      const languageId = parseInt(req.params.languageId);
      if (isNaN(languageId)) {
        return res.status(400).json({ message: "Invalid language ID" });
      }
      
      const lessons = await storage.getLessons(languageId);
      res.json(lessons);
    } catch (error) {
      console.error("Error fetching lessons:", error);
      res.status(500).json({ message: "Failed to fetch lessons" });
    }
  });

  app.get('/api/lessons/:id', async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid lesson ID" });
      }
      
      const lesson = await storage.getLesson(id);
      if (!lesson) {
        return res.status(404).json({ message: "Lesson not found" });
      }
      
      res.json(lesson);
    } catch (error) {
      console.error("Error fetching lesson:", error);
      res.status(500).json({ message: "Failed to fetch lesson" });
    }
  });

  // Exercise routes
  app.get('/api/lessons/:lessonId/exercises', async (req, res) => {
    try {
      const lessonId = parseInt(req.params.lessonId);
      if (isNaN(lessonId)) {
        return res.status(400).json({ message: "Invalid lesson ID" });
      }
      
      const exercises = await storage.getExercises(lessonId);
      res.json(exercises);
    } catch (error) {
      console.error("Error fetching exercises:", error);
      res.status(500).json({ message: "Failed to fetch exercises" });
    }
  });

  app.get('/api/exercises/:id', async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid exercise ID" });
      }
      
      const exercise = await storage.getExercise(id);
      if (!exercise) {
        return res.status(404).json({ message: "Exercise not found" });
      }
      
      res.json(exercise);
    } catch (error) {
      console.error("Error fetching exercise:", error);
      res.status(500).json({ message: "Failed to fetch exercise" });
    }
  });

  // Progress routes
  app.get('/api/progress', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const progress = await storage.getUserProgress(userId);
      res.json(progress);
    } catch (error) {
      console.error("Error fetching progress:", error);
      res.status(500).json({ message: "Failed to fetch progress" });
    }
  });

  app.post('/api/progress', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const progressData = insertProgressSchema.parse({
        ...req.body,
        userId,
      });
      
      const progress = await storage.updateProgress(progressData);
      res.json(progress);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid progress data", errors: error.errors });
      }
      console.error("Error updating progress:", error);
      res.status(500).json({ message: "Failed to update progress" });
    }
  });

  // User statistics
  app.get('/api/stats', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const stats = await storage.getUserStats(userId);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching stats:", error);
      res.status(500).json({ message: "Failed to fetch statistics" });
    }
  });

  // Achievement routes
  app.get('/api/achievements', async (req, res) => {
    try {
      const achievements = await storage.getAchievements();
      res.json(achievements);
    } catch (error) {
      console.error("Error fetching achievements:", error);
      res.status(500).json({ message: "Failed to fetch achievements" });
    }
  });

  app.get('/api/user-achievements', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const userAchievements = await storage.getUserAchievements(userId);
      res.json(userAchievements);
    } catch (error) {
      console.error("Error fetching user achievements:", error);
      res.status(500).json({ message: "Failed to fetch user achievements" });
    }
  });

  // Code execution route
  app.post('/api/execute', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { code, language, exerciseId } = req.body;
      
      if (!code || !language) {
        return res.status(400).json({ message: "Code and language are required" });
      }

      // Save execution to database
      const executionData = insertCodeExecutionSchema.parse({
        userId,
        exerciseId: exerciseId ? parseInt(exerciseId) : null,
        code,
        language,
        output: "Code execution not implemented yet",
        status: "success",
        executionTime: 100,
      });
      
      const execution = await storage.saveCodeExecution(executionData);
      
      // For now, return a simple success response
      // In production, this would integrate with Judge0 API or similar service
      res.json({
        output: "Code execution not implemented yet - this is a placeholder response",
        status: "success",
        executionTime: 100,
        executionId: execution.id,
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid execution data", errors: error.errors });
      }
      console.error("Error executing code:", error);
      res.status(500).json({ message: "Failed to execute code" });
    }
  });

  // Code execution history
  app.get('/api/executions', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 50;
      const executions = await storage.getUserCodeExecutions(userId, limit);
      res.json(executions);
    } catch (error) {
      console.error("Error fetching code executions:", error);
      res.status(500).json({ message: "Failed to fetch code executions" });
    }
  });

  // Seed data route (for initial setup)
  app.post('/api/seed-languages', async (req, res) => {
    try {
      const sampleLanguages = [
        {
          name: 'Python',
          description: 'A versatile, beginner-friendly language perfect for web development, data science, and automation.',
          icon: 'SiPython',
          color: '#3776ab',
          difficulty: 'beginner',
          youtubeUrl: 'https://www.youtube.com/watch?v=rfscVS0vtbw',
          youtubeThumbnail: 'https://img.youtube.com/vi/rfscVS0vtbw/maxresdefault.jpg',
          isActive: true
        },
        {
          name: 'JavaScript',
          description: 'The language of the web. Essential for frontend development and increasingly popular for backend.',
          icon: 'SiJavascript',
          color: '#f7df1e',
          difficulty: 'beginner',
          youtubeUrl: 'https://www.youtube.com/watch?v=PkZNo7MFNFg',
          youtubeThumbnail: 'https://img.youtube.com/vi/PkZNo7MFNFg/maxresdefault.jpg',
          isActive: true
        },
        {
          name: 'TypeScript',
          description: 'JavaScript with static typing. Brings reliability and better tooling to large applications.',
          icon: 'SiTypescript',
          color: '#3178c6',
          difficulty: 'intermediate',
          youtubeUrl: 'https://www.youtube.com/watch?v=BwuLxPH8IDs',
          youtubeThumbnail: 'https://img.youtube.com/vi/BwuLxPH8IDs/maxresdefault.jpg',
          isActive: true
        },
        {
          name: 'Java',
          description: 'Enterprise-grade language known for its stability, security, and platform independence.',
          icon: 'SiOpenjdk',
          color: '#ed8b00',
          difficulty: 'intermediate',
          youtubeUrl: 'https://www.youtube.com/watch?v=eIrMbAQSU34',
          youtubeThumbnail: 'https://img.youtube.com/vi/eIrMbAQSU34/maxresdefault.jpg',
          isActive: true
        },
        {
          name: 'C++',
          description: 'Powerful systems programming language offering fine control over hardware and memory.',
          icon: 'SiCplusplus',
          color: '#00599c',
          difficulty: 'advanced',
          youtubeUrl: 'https://www.youtube.com/watch?v=vLnPwxZdW4Y',
          youtubeThumbnail: 'https://img.youtube.com/vi/vLnPwxZdW4Y/maxresdefault.jpg',
          isActive: true
        },
        {
          name: 'Go',
          description: 'Modern language designed for simplicity, concurrency, and building scalable web services.',
          icon: 'SiGo',
          color: '#00add8',
          difficulty: 'intermediate',
          youtubeUrl: 'https://www.youtube.com/watch?v=YS4e4q9oBaU',
          youtubeThumbnail: 'https://img.youtube.com/vi/YS4e4q9oBaU/maxresdefault.jpg',
          isActive: true
        },
        {
          name: 'Rust',
          description: 'Systems programming language focused on safety, speed, and concurrency without garbage collection.',
          icon: 'SiRust',
          color: '#000000',
          difficulty: 'advanced',
          youtubeUrl: 'https://www.youtube.com/watch?v=zF34dRivLOw',
          youtubeThumbnail: 'https://img.youtube.com/vi/zF34dRivLOw/maxresdefault.jpg',
          isActive: true
        },
        {
          name: 'Swift',
          description: 'Apple\'s modern language for iOS, macOS, and other Apple platform development.',
          icon: 'SiSwift',
          color: '#fa7343',
          difficulty: 'intermediate',
          youtubeUrl: 'https://www.youtube.com/watch?v=comQ1-x2a1Q',
          youtubeThumbnail: 'https://img.youtube.com/vi/comQ1-x2a1Q/maxresdefault.jpg',
          isActive: true
        }
      ];

      // Clear existing languages and seed new ones
      const existingLanguages = await storage.getLanguages();
      if (existingLanguages.length === 0) {
        for (const lang of sampleLanguages) {
          await storage.createLanguage(lang);
        }
        res.json({ message: 'Languages seeded successfully', count: sampleLanguages.length });
      } else {
        res.json({ message: 'Languages already exist', count: existingLanguages.length });
      }
    } catch (error) {
      console.error('Error seeding languages:', error);
      res.status(500).json({ message: 'Failed to seed languages' });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
