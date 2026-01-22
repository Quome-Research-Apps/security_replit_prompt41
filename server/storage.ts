import {
  courses,
  lessons,
  quizQuestions,
  resources,
  purchases,
  subscriptions,
  lessonProgress,
  courseProgress,
  reviews,
  userProfiles,
  type Course,
  type InsertCourse,
  type Lesson,
  type InsertLesson,
  type QuizQuestion,
  type InsertQuizQuestion,
  type Resource,
  type InsertResource,
  type Purchase,
  type InsertPurchase,
  type Subscription,
  type InsertSubscription,
  type LessonProgress,
  type InsertLessonProgress,
  type CourseProgress,
  type InsertCourseProgress,
  type Review,
  type InsertReview,
  type UserProfile,
  type InsertUserProfile,
  users,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, sql, count, avg } from "drizzle-orm";

export interface IStorage {
  // User Profiles
  getUserProfile(userId: string): Promise<UserProfile | undefined>;
  createUserProfile(profile: InsertUserProfile): Promise<UserProfile>;
  updateUserProfile(userId: string, updates: Partial<InsertUserProfile>): Promise<UserProfile | undefined>;

  // Courses
  getCourse(id: string): Promise<Course | undefined>;
  getCourses(filters?: { category?: string; instructorId?: string; isPublished?: boolean }): Promise<Course[]>;
  createCourse(course: InsertCourse): Promise<Course>;
  updateCourse(id: string, updates: Partial<InsertCourse>): Promise<Course | undefined>;
  deleteCourse(id: string): Promise<void>;

  // Lessons
  getLesson(id: string): Promise<Lesson | undefined>;
  getLessonsByCourse(courseId: string): Promise<Lesson[]>;
  createLesson(lesson: InsertLesson): Promise<Lesson>;
  updateLesson(id: string, updates: Partial<InsertLesson>): Promise<Lesson | undefined>;
  deleteLesson(id: string): Promise<void>;

  // Quiz Questions
  getQuizQuestionsByLesson(lessonId: string): Promise<QuizQuestion[]>;
  createQuizQuestion(question: InsertQuizQuestion): Promise<QuizQuestion>;
  deleteQuizQuestionsByLesson(lessonId: string): Promise<void>;

  // Resources
  getResourcesByLesson(lessonId: string): Promise<Resource[]>;
  createResource(resource: InsertResource): Promise<Resource>;
  deleteResource(id: string): Promise<void>;

  // Purchases
  getPurchase(userId: string, courseId: string): Promise<Purchase | undefined>;
  getPurchasesByUser(userId: string): Promise<Purchase[]>;
  createPurchase(purchase: InsertPurchase): Promise<Purchase>;

  // Subscriptions
  getActiveSubscription(userId: string): Promise<Subscription | undefined>;
  createSubscription(subscription: InsertSubscription): Promise<Subscription>;

  // Lesson Progress
  getLessonProgress(userId: string, lessonId: string): Promise<LessonProgress | undefined>;
  getLessonProgressByUser(userId: string): Promise<LessonProgress[]>;
  upsertLessonProgress(progress: InsertLessonProgress): Promise<LessonProgress>;

  // Course Progress
  getCourseProgress(userId: string, courseId: string): Promise<CourseProgress | undefined>;
  getCourseProgressByUser(userId: string): Promise<CourseProgress[]>;
  upsertCourseProgress(progress: InsertCourseProgress): Promise<CourseProgress>;

  // Reviews
  getReviewsByCourse(courseId: string): Promise<Review[]>;
  getReviewByUser(userId: string, courseId: string): Promise<Review | undefined>;
  createReview(review: InsertReview): Promise<Review>;
}

export class DatabaseStorage implements IStorage {
  // User Profiles
  async getUserProfile(userId: string): Promise<UserProfile | undefined> {
    const [profile] = await db.select().from(userProfiles).where(eq(userProfiles.userId, userId));
    return profile;
  }

  async createUserProfile(profile: InsertUserProfile): Promise<UserProfile> {
    const [result] = await db.insert(userProfiles).values(profile).returning();
    return result;
  }

  async updateUserProfile(userId: string, updates: Partial<InsertUserProfile>): Promise<UserProfile | undefined> {
    const [result] = await db.update(userProfiles).set(updates).where(eq(userProfiles.userId, userId)).returning();
    return result;
  }

  // Courses
  async getCourse(id: string): Promise<Course | undefined> {
    const [course] = await db.select().from(courses).where(eq(courses.id, id));
    return course;
  }

  async getCourses(filters?: { category?: string; instructorId?: string; isPublished?: boolean }): Promise<Course[]> {
    let query = db.select().from(courses);
    
    if (filters?.isPublished !== undefined) {
      query = query.where(eq(courses.isPublished, filters.isPublished)) as any;
    }
    
    if (filters?.instructorId) {
      query = query.where(eq(courses.instructorId, filters.instructorId)) as any;
    }
    
    if (filters?.category) {
      query = query.where(eq(courses.category, filters.category)) as any;
    }

    return query.orderBy(desc(courses.createdAt));
  }

  async createCourse(course: InsertCourse): Promise<Course> {
    const [result] = await db.insert(courses).values(course).returning();
    return result;
  }

  async updateCourse(id: string, updates: Partial<InsertCourse>): Promise<Course | undefined> {
    const [result] = await db.update(courses).set({ ...updates, updatedAt: new Date() }).where(eq(courses.id, id)).returning();
    return result;
  }

  async deleteCourse(id: string): Promise<void> {
    await db.delete(courses).where(eq(courses.id, id));
  }

  // Lessons
  async getLesson(id: string): Promise<Lesson | undefined> {
    const [lesson] = await db.select().from(lessons).where(eq(lessons.id, id));
    return lesson;
  }

  async getLessonsByCourse(courseId: string): Promise<Lesson[]> {
    return db.select().from(lessons).where(eq(lessons.courseId, courseId)).orderBy(lessons.orderIndex);
  }

  async createLesson(lesson: InsertLesson): Promise<Lesson> {
    const [result] = await db.insert(lessons).values(lesson).returning();
    return result;
  }

  async updateLesson(id: string, updates: Partial<InsertLesson>): Promise<Lesson | undefined> {
    const [result] = await db.update(lessons).set(updates).where(eq(lessons.id, id)).returning();
    return result;
  }

  async deleteLesson(id: string): Promise<void> {
    await db.delete(lessons).where(eq(lessons.id, id));
  }

  // Quiz Questions
  async getQuizQuestionsByLesson(lessonId: string): Promise<QuizQuestion[]> {
    return db.select().from(quizQuestions).where(eq(quizQuestions.lessonId, lessonId)).orderBy(quizQuestions.orderIndex);
  }

  async createQuizQuestion(question: InsertQuizQuestion): Promise<QuizQuestion> {
    const [result] = await db.insert(quizQuestions).values(question).returning();
    return result;
  }

  async deleteQuizQuestionsByLesson(lessonId: string): Promise<void> {
    await db.delete(quizQuestions).where(eq(quizQuestions.lessonId, lessonId));
  }

  // Resources
  async getResourcesByLesson(lessonId: string): Promise<Resource[]> {
    return db.select().from(resources).where(eq(resources.lessonId, lessonId));
  }

  async createResource(resource: InsertResource): Promise<Resource> {
    const [result] = await db.insert(resources).values(resource).returning();
    return result;
  }

  async deleteResource(id: string): Promise<void> {
    await db.delete(resources).where(eq(resources.id, id));
  }

  // Purchases
  async getPurchase(userId: string, courseId: string): Promise<Purchase | undefined> {
    const [purchase] = await db.select().from(purchases).where(
      and(eq(purchases.userId, userId), eq(purchases.courseId, courseId))
    );
    return purchase;
  }

  async getPurchasesByUser(userId: string): Promise<Purchase[]> {
    return db.select().from(purchases).where(eq(purchases.userId, userId));
  }

  async createPurchase(purchase: InsertPurchase): Promise<Purchase> {
    const [result] = await db.insert(purchases).values(purchase).returning();
    return result;
  }

  // Subscriptions
  async getActiveSubscription(userId: string): Promise<Subscription | undefined> {
    const [sub] = await db.select().from(subscriptions).where(
      and(
        eq(subscriptions.userId, userId),
        eq(subscriptions.isActive, true)
      )
    );
    if (sub && sub.expiresAt && new Date(sub.expiresAt) < new Date()) {
      await db.update(subscriptions).set({ isActive: false }).where(eq(subscriptions.id, sub.id));
      return undefined;
    }
    return sub;
  }

  async createSubscription(subscription: InsertSubscription): Promise<Subscription> {
    const [result] = await db.insert(subscriptions).values(subscription).returning();
    return result;
  }

  // Lesson Progress
  async getLessonProgress(userId: string, lessonId: string): Promise<LessonProgress | undefined> {
    const [progress] = await db.select().from(lessonProgress).where(
      and(eq(lessonProgress.userId, userId), eq(lessonProgress.lessonId, lessonId))
    );
    return progress;
  }

  async getLessonProgressByUser(userId: string): Promise<LessonProgress[]> {
    return db.select().from(lessonProgress).where(eq(lessonProgress.userId, userId));
  }

  async upsertLessonProgress(progress: InsertLessonProgress): Promise<LessonProgress> {
    const existing = await this.getLessonProgress(progress.userId, progress.lessonId);
    if (existing) {
      const [result] = await db.update(lessonProgress).set(progress).where(eq(lessonProgress.id, existing.id)).returning();
      return result;
    }
    const [result] = await db.insert(lessonProgress).values(progress).returning();
    return result;
  }

  // Course Progress
  async getCourseProgress(userId: string, courseId: string): Promise<CourseProgress | undefined> {
    const [progress] = await db.select().from(courseProgress).where(
      and(eq(courseProgress.userId, userId), eq(courseProgress.courseId, courseId))
    );
    return progress;
  }

  async getCourseProgressByUser(userId: string): Promise<CourseProgress[]> {
    return db.select().from(courseProgress).where(eq(courseProgress.userId, userId));
  }

  async upsertCourseProgress(progress: InsertCourseProgress): Promise<CourseProgress> {
    const existing = await this.getCourseProgress(progress.userId, progress.courseId);
    if (existing) {
      const [result] = await db.update(courseProgress).set(progress).where(eq(courseProgress.id, existing.id)).returning();
      return result;
    }
    const [result] = await db.insert(courseProgress).values(progress).returning();
    return result;
  }

  // Reviews
  async getReviewsByCourse(courseId: string): Promise<Review[]> {
    return db.select().from(reviews).where(eq(reviews.courseId, courseId)).orderBy(desc(reviews.createdAt));
  }

  async getReviewByUser(userId: string, courseId: string): Promise<Review | undefined> {
    const [review] = await db.select().from(reviews).where(
      and(eq(reviews.userId, userId), eq(reviews.courseId, courseId))
    );
    return review;
  }

  async createReview(review: InsertReview): Promise<Review> {
    const [result] = await db.insert(reviews).values(review).returning();
    return result;
  }
}

export const storage = new DatabaseStorage();
