import {
  users,
  languages,
  lessons,
  exercises,
  progress,
  achievements,
  userAchievements,
  codeExecutions,
  type User,
  type UpsertUser,
  type Language,
  type InsertLanguage,
  type Lesson,
  type InsertLesson,
  type Exercise,
  type InsertExercise,
  type Progress,
  type InsertProgress,
  type Achievement,
  type InsertAchievement,
  type UserAchievement,
  type CodeExecution,
  type InsertCodeExecution,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, asc, count, sql } from "drizzle-orm";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Language operations
  getLanguages(): Promise<Language[]>;
  getLanguage(id: number): Promise<Language | undefined>;
  createLanguage(language: InsertLanguage): Promise<Language>;
  
  // Lesson operations
  getLessons(languageId: number): Promise<Lesson[]>;
  getLesson(id: number): Promise<Lesson | undefined>;
  createLesson(lesson: InsertLesson): Promise<Lesson>;
  
  // Exercise operations
  getExercises(lessonId: number): Promise<Exercise[]>;
  getExercise(id: number): Promise<Exercise | undefined>;
  createExercise(exercise: InsertExercise): Promise<Exercise>;
  
  // Progress operations
  getUserProgress(userId: string): Promise<Progress[]>;
  getLessonProgress(userId: string, lessonId: number): Promise<Progress | undefined>;
  updateProgress(progressData: InsertProgress): Promise<Progress>;
  
  // Achievement operations
  getAchievements(): Promise<Achievement[]>;
  getUserAchievements(userId: string): Promise<UserAchievement[]>;
  unlockAchievement(userId: string, achievementId: number): Promise<UserAchievement>;
  
  // Code execution operations
  saveCodeExecution(execution: InsertCodeExecution): Promise<CodeExecution>;
  getUserCodeExecutions(userId: string, limit?: number): Promise<CodeExecution[]>;
  
  // Statistics
  getUserStats(userId: string): Promise<{
    totalLessonsCompleted: number;
    totalExercisesCompleted: number;
    totalTimeSpent: number;
    currentStreak: number;
    totalPoints: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    // For Replit Auth, we need to handle the case where user ID comes from claims
    const userToInsert = {
      ...userData,
      id: userData.id || undefined, // Allow ID to be passed for upsert
    };
    
    const [user] = await db
      .insert(users)
      .values(userToInsert)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }
  
  // Language operations
  async getLanguages(): Promise<Language[]> {
    return db.select().from(languages).where(eq(languages.isActive, true)).orderBy(asc(languages.name));
  }
  
  async getLanguage(id: number): Promise<Language | undefined> {
    const [language] = await db.select().from(languages).where(eq(languages.id, id));
    return language;
  }
  
  async createLanguage(language: InsertLanguage): Promise<Language> {
    const [newLanguage] = await db.insert(languages).values(language).returning();
    return newLanguage;
  }
  
  // Lesson operations
  async getLessons(languageId: number): Promise<Lesson[]> {
    return db.select().from(lessons)
      .where(and(eq(lessons.languageId, languageId), eq(lessons.isActive, true)))
      .orderBy(asc(lessons.order));
  }
  
  async getLesson(id: number): Promise<Lesson | undefined> {
    const [lesson] = await db.select().from(lessons).where(eq(lessons.id, id));
    return lesson;
  }
  
  async createLesson(lesson: InsertLesson): Promise<Lesson> {
    const [newLesson] = await db.insert(lessons).values(lesson).returning();
    return newLesson;
  }
  
  // Exercise operations
  async getExercises(lessonId: number): Promise<Exercise[]> {
    return db.select().from(exercises)
      .where(eq(exercises.lessonId, lessonId))
      .orderBy(asc(exercises.order));
  }
  
  async getExercise(id: number): Promise<Exercise | undefined> {
    const [exercise] = await db.select().from(exercises).where(eq(exercises.id, id));
    return exercise;
  }
  
  async createExercise(exercise: InsertExercise): Promise<Exercise> {
    const [newExercise] = await db.insert(exercises).values(exercise).returning();
    return newExercise;
  }
  
  // Progress operations
  async getUserProgress(userId: string): Promise<Progress[]> {
    return db.select().from(progress)
      .where(eq(progress.userId, userId))
      .orderBy(desc(progress.createdAt));
  }
  
  async getLessonProgress(userId: string, lessonId: number): Promise<Progress | undefined> {
    const [progressRecord] = await db.select().from(progress)
      .where(and(eq(progress.userId, userId), eq(progress.lessonId, lessonId)));
    return progressRecord;
  }
  
  async updateProgress(progressData: InsertProgress): Promise<Progress> {
    const [existingProgress] = await db.select().from(progress)
      .where(and(
        eq(progress.userId, progressData.userId!),
        eq(progress.lessonId, progressData.lessonId!),
        progressData.exerciseId ? eq(progress.exerciseId, progressData.exerciseId) : sql`exercise_id IS NULL`
      ));
    
    if (existingProgress) {
      const [updatedProgress] = await db.update(progress)
        .set({
          ...progressData,
          attempts: (existingProgress.attempts || 0) + 1,
          completedAt: progressData.completed ? new Date() : existingProgress.completedAt,
        })
        .where(eq(progress.id, existingProgress.id))
        .returning();
      return updatedProgress;
    } else {
      const [newProgress] = await db.insert(progress).values({
        ...progressData,
        attempts: 1,
        completedAt: progressData.completed ? new Date() : null,
      }).returning();
      return newProgress;
    }
  }
  
  // Achievement operations
  async getAchievements(): Promise<Achievement[]> {
    return db.select().from(achievements).where(eq(achievements.isActive, true));
  }
  
  async getUserAchievements(userId: string): Promise<UserAchievement[]> {
    return db.select().from(userAchievements)
      .where(eq(userAchievements.userId, userId))
      .orderBy(desc(userAchievements.unlockedAt));
  }
  
  async unlockAchievement(userId: string, achievementId: number): Promise<UserAchievement> {
    const [userAchievement] = await db.insert(userAchievements)
      .values({ userId, achievementId })
      .returning();
    return userAchievement;
  }
  
  // Code execution operations
  async saveCodeExecution(execution: InsertCodeExecution): Promise<CodeExecution> {
    const [newExecution] = await db.insert(codeExecutions).values(execution).returning();
    return newExecution;
  }
  
  async getUserCodeExecutions(userId: string, limit = 50): Promise<CodeExecution[]> {
    return db.select().from(codeExecutions)
      .where(eq(codeExecutions.userId, userId))
      .orderBy(desc(codeExecutions.createdAt))
      .limit(limit);
  }
  
  // Statistics
  async getUserStats(userId: string): Promise<{
    totalLessonsCompleted: number;
    totalExercisesCompleted: number;
    totalTimeSpent: number;
    currentStreak: number;
    totalPoints: number;
  }> {
    const [lessonStats] = await db
      .select({ count: count() })
      .from(progress)
      .where(and(eq(progress.userId, userId), eq(progress.completed, true), sql`lesson_id IS NOT NULL`));
    
    const [exerciseStats] = await db
      .select({ count: count() })
      .from(progress)
      .where(and(eq(progress.userId, userId), eq(progress.completed, true), sql`exercise_id IS NOT NULL`));
    
    const [timeStats] = await db
      .select({ total: sql<number>`COALESCE(SUM(time_spent), 0)` })
      .from(progress)
      .where(eq(progress.userId, userId));
    
    const [pointStats] = await db
      .select({ total: sql<number>`COALESCE(SUM(score), 0)` })
      .from(progress)
      .where(eq(progress.userId, userId));
    
    // Calculate streak (simplified - consecutive days with progress)
    const recentProgress = await db.select({ completedAt: progress.completedAt })
      .from(progress)
      .where(and(eq(progress.userId, userId), eq(progress.completed, true)))
      .orderBy(desc(progress.completedAt))
      .limit(30);
    
    let currentStreak = 0;
    const today = new Date();
    const completedDates = new Set();
    
    recentProgress.forEach(p => {
      if (p.completedAt) {
        const date = new Date(String(p.completedAt)).toDateString();
        completedDates.add(date);
      }
    });
    
    const sortedDates = Array.from(completedDates).sort((a, b) => new Date(String(b)).getTime() - new Date(String(a)).getTime());
    
    for (let i = 0; i < sortedDates.length; i++) {
      const checkDate = new Date(today);
      checkDate.setDate(today.getDate() - i);
      
      if (sortedDates.includes(checkDate.toDateString())) {
        currentStreak++;
      } else {
        break;
      }
    }
    
    return {
      totalLessonsCompleted: lessonStats.count,
      totalExercisesCompleted: exerciseStats.count,
      totalTimeSpent: timeStats.total || 0,
      currentStreak,
      totalPoints: pointStats.total || 0,
    };
  }
}

export const storage = new DatabaseStorage();
