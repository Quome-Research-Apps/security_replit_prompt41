import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated, registerAuthRoutes } from "./replit_integrations/auth";
import { db } from "./db";
import { 
  users, 
  courses, 
  lessons, 
  reviews, 
  purchases, 
  quizQuestions, 
  resources,
  insertCourseSchema,
  insertReviewSchema,
} from "@shared/schema";
import { eq, desc, sql, and, count, avg } from "drizzle-orm";
import { z } from "zod";

const createCourseApiSchema = insertCourseSchema.omit({ instructorId: true }).extend({
  title: z.string().min(1, "Title is required"),
  description: z.string().min(1, "Description is required"),
  price: z.string().or(z.number()).transform(v => String(v)),
  lessons: z.array(z.object({
    id: z.string().optional(),
    title: z.string(),
    description: z.string().optional(),
    type: z.enum(["video", "text", "quiz"]),
    content: z.string().optional(),
    videoUrl: z.string().optional(),
    duration: z.number().optional(),
    orderIndex: z.number(),
  })).optional(),
});

const createReviewApiSchema = z.object({
  rating: z.number().min(1).max(5),
  comment: z.string().optional(),
});

const patchCourseApiSchema = z.object({
  isPublished: z.boolean().optional(),
  title: z.string().optional(),
  description: z.string().optional(),
  price: z.string().or(z.number()).transform(v => String(v)).optional(),
  thumbnailUrl: z.string().optional(),
  category: z.string().optional(),
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  await setupAuth(app);
  registerAuthRoutes(app);

  // Get all published courses with metadata
  app.get("/api/courses", async (req, res) => {
    try {
      const allCourses = await db
        .select({
          id: courses.id,
          instructorId: courses.instructorId,
          title: courses.title,
          description: courses.description,
          thumbnailUrl: courses.thumbnailUrl,
          price: courses.price,
          isPublished: courses.isPublished,
          category: courses.category,
          createdAt: courses.createdAt,
          updatedAt: courses.updatedAt,
        })
        .from(courses)
        .where(eq(courses.isPublished, true))
        .orderBy(desc(courses.createdAt));

      const coursesWithMeta = await Promise.all(
        allCourses.map(async (course) => {
          const [instructor] = await db
            .select({ firstName: users.firstName, lastName: users.lastName })
            .from(users)
            .where(eq(users.id, course.instructorId));

          const lessonList = await db
            .select({ id: lessons.id, duration: lessons.duration })
            .from(lessons)
            .where(eq(lessons.courseId, course.id));

          const reviewList = await db
            .select({ rating: reviews.rating })
            .from(reviews)
            .where(eq(reviews.courseId, course.id));

          const purchaseCount = await db
            .select({ count: count() })
            .from(purchases)
            .where(eq(purchases.courseId, course.id));

          const avgRating = reviewList.length > 0
            ? reviewList.reduce((sum, r) => sum + r.rating, 0) / reviewList.length
            : 0;

          const totalDuration = lessonList.reduce((sum, l) => sum + (l.duration || 0), 0);

          return {
            ...course,
            instructor,
            lessonCount: lessonList.length,
            averageRating: avgRating,
            totalStudents: purchaseCount[0]?.count || 0,
            duration: totalDuration,
          };
        })
      );

      res.json(coursesWithMeta);
    } catch (error) {
      console.error("Error fetching courses:", error);
      res.status(500).json({ message: "Failed to fetch courses" });
    }
  });

  // Get single course with details
  app.get("/api/courses/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const user = (req as any).user;
      const userId = user?.claims?.sub;

      const course = await storage.getCourse(id);
      if (!course) {
        return res.status(404).json({ message: "Course not found" });
      }

      const [instructor] = await db
        .select({
          id: users.id,
          firstName: users.firstName,
          lastName: users.lastName,
          profileImageUrl: users.profileImageUrl,
        })
        .from(users)
        .where(eq(users.id, course.instructorId));

      const lessonList = await storage.getLessonsByCourse(id);
      const reviewList = await storage.getReviewsByCourse(id);

      const reviewsWithUsers = await Promise.all(
        reviewList.map(async (review) => {
          const [user] = await db
            .select({
              firstName: users.firstName,
              lastName: users.lastName,
              profileImageUrl: users.profileImageUrl,
            })
            .from(users)
            .where(eq(users.id, review.userId));
          return { ...review, user };
        })
      );

      const purchaseCount = await db
        .select({ count: count() })
        .from(purchases)
        .where(eq(purchases.courseId, id));

      const avgRating = reviewList.length > 0
        ? reviewList.reduce((sum, r) => sum + r.rating, 0) / reviewList.length
        : 0;

      const totalDuration = lessonList.reduce((sum, l) => sum + (l.duration || 0), 0);

      let isPurchased = false;
      let hasSubscription = false;
      let progress = null;

      if (userId) {
        const purchase = await storage.getPurchase(userId, id);
        isPurchased = !!purchase;

        const subscription = await storage.getActiveSubscription(userId);
        hasSubscription = !!subscription;

        const courseProgressData = await storage.getCourseProgress(userId, id);
        if (courseProgressData) {
          progress = {
            completedLessons: courseProgressData.completedLessons || 0,
            totalLessons: courseProgressData.totalLessons || lessonList.length,
            progressPercent: courseProgressData.progressPercent || 0,
          };
        }
      }

      res.json({
        ...course,
        instructor,
        lessons: lessonList,
        reviews: reviewsWithUsers,
        lessonCount: lessonList.length,
        averageRating: avgRating,
        totalStudents: purchaseCount[0]?.count || 0,
        duration: totalDuration,
        isPurchased,
        hasSubscription,
        progress,
      });
    } catch (error) {
      console.error("Error fetching course:", error);
      res.status(500).json({ message: "Failed to fetch course" });
    }
  });

  // Get course for learning (with lesson details)
  app.get("/api/courses/:id/learn", isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.claims.sub;

      const course = await storage.getCourse(id);
      if (!course) {
        return res.status(404).json({ message: "Course not found" });
      }

      const purchase = await storage.getPurchase(userId, id);
      const subscription = await storage.getActiveSubscription(userId);

      if (!purchase && !subscription) {
        return res.status(403).json({ message: "You don't have access to this course" });
      }

      const lessonList = await storage.getLessonsByCourse(id);
      const userProgress = await storage.getLessonProgressByUser(userId);
      const completedLessonIds = new Set(
        userProgress.filter((p) => p.completed).map((p) => p.lessonId)
      );

      const lessonsWithDetails = await Promise.all(
        lessonList.map(async (lesson) => {
          const quiz = await storage.getQuizQuestionsByLesson(lesson.id);
          const res = await storage.getResourcesByLesson(lesson.id);
          return {
            ...lesson,
            quizQuestions: quiz,
            resources: res,
            isCompleted: completedLessonIds.has(lesson.id),
          };
        })
      );

      const courseProgressData = await storage.getCourseProgress(userId, id);
      const completedCount = lessonsWithDetails.filter((l) => l.isCompleted).length;
      const progressPercent = lessonList.length > 0
        ? Math.round((completedCount / lessonList.length) * 100)
        : 0;

      res.json({
        ...course,
        lessons: lessonsWithDetails,
        progress: {
          completedLessons: completedCount,
          totalLessons: lessonList.length,
          progressPercent,
          certificateIssued: courseProgressData?.certificateIssued || false,
          certificateUrl: courseProgressData?.certificateUrl,
        },
      });
    } catch (error) {
      console.error("Error fetching course for learning:", error);
      res.status(500).json({ message: "Failed to fetch course" });
    }
  });

  // Create course
  app.post("/api/courses", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      const validation = createCourseApiSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ 
          message: "Invalid course data", 
          errors: validation.error.errors 
        });
      }
      
      const { lessons: lessonData, ...courseData } = validation.data;

      const course = await storage.createCourse({
        ...courseData,
        instructorId: userId,
      });

      if (lessonData && Array.isArray(lessonData)) {
        for (let i = 0; i < lessonData.length; i++) {
          await storage.createLesson({
            ...lessonData[i],
            courseId: course.id,
            orderIndex: i,
          });
        }
      }

      res.json(course);
    } catch (error) {
      console.error("Error creating course:", error);
      res.status(500).json({ message: "Failed to create course" });
    }
  });

  // Update course
  app.put("/api/courses/:id", isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.claims.sub;
      
      const validation = createCourseApiSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ 
          message: "Invalid course data", 
          errors: validation.error.errors 
        });
      }
      
      const { lessons: lessonData, ...courseData } = validation.data;

      const course = await storage.getCourse(id);
      if (!course) {
        return res.status(404).json({ message: "Course not found" });
      }

      if (course.instructorId !== userId) {
        return res.status(403).json({ message: "Not authorized" });
      }

      const updated = await storage.updateCourse(id, courseData);

      if (lessonData && Array.isArray(lessonData)) {
        const existingLessons = await storage.getLessonsByCourse(id);
        const existingIds = new Set(existingLessons.map((l) => l.id));
        const newIds = new Set(lessonData.filter((l: any) => l.id).map((l: any) => l.id));

        for (const existing of existingLessons) {
          if (!newIds.has(existing.id)) {
            await storage.deleteLesson(existing.id);
          }
        }

        for (let i = 0; i < lessonData.length; i++) {
          const lesson = lessonData[i];
          if (lesson.id && existingIds.has(lesson.id)) {
            await storage.updateLesson(lesson.id, {
              ...lesson,
              orderIndex: i,
            });
          } else {
            await storage.createLesson({
              ...lesson,
              courseId: id,
              orderIndex: i,
            });
          }
        }
      }

      res.json(updated);
    } catch (error) {
      console.error("Error updating course:", error);
      res.status(500).json({ message: "Failed to update course" });
    }
  });

  // Patch course (for publish/unpublish)
  app.patch("/api/courses/:id", isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.claims.sub;
      
      const validation = patchCourseApiSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ 
          message: "Invalid update data", 
          errors: validation.error.errors 
        });
      }

      const course = await storage.getCourse(id);
      if (!course) {
        return res.status(404).json({ message: "Course not found" });
      }

      if (course.instructorId !== userId) {
        return res.status(403).json({ message: "Not authorized" });
      }

      const updated = await storage.updateCourse(id, validation.data);
      res.json(updated);
    } catch (error) {
      console.error("Error patching course:", error);
      res.status(500).json({ message: "Failed to update course" });
    }
  });

  // Purchase course
  app.post("/api/courses/:id/purchase", isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.claims.sub;

      const course = await storage.getCourse(id);
      if (!course) {
        return res.status(404).json({ message: "Course not found" });
      }

      const existingPurchase = await storage.getPurchase(userId, id);
      if (existingPurchase) {
        return res.status(400).json({ message: "Already purchased" });
      }

      const purchase = await storage.createPurchase({
        userId,
        courseId: id,
        amount: course.price,
      });

      const lessonList = await storage.getLessonsByCourse(id);
      await storage.upsertCourseProgress({
        userId,
        courseId: id,
        completedLessons: 0,
        totalLessons: lessonList.length,
        progressPercent: 0,
      });

      res.json(purchase);
    } catch (error) {
      console.error("Error purchasing course:", error);
      res.status(500).json({ message: "Failed to purchase course" });
    }
  });

  // Submit review
  app.post("/api/courses/:id/reviews", isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.claims.sub;
      
      const validation = createReviewApiSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ 
          message: "Invalid review data", 
          errors: validation.error.errors 
        });
      }
      
      const { rating, comment } = validation.data;

      const existingReview = await storage.getReviewByUser(userId, id);
      if (existingReview) {
        return res.status(400).json({ message: "Already reviewed" });
      }

      const review = await storage.createReview({
        userId,
        courseId: id,
        rating,
        comment,
      });

      res.json(review);
    } catch (error) {
      console.error("Error creating review:", error);
      res.status(500).json({ message: "Failed to create review" });
    }
  });

  // Complete lesson
  app.post("/api/lessons/:id/complete", isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.claims.sub;

      const lesson = await storage.getLesson(id);
      if (!lesson) {
        return res.status(404).json({ message: "Lesson not found" });
      }

      await storage.upsertLessonProgress({
        userId,
        lessonId: id,
        completed: true,
        completedAt: new Date(),
      });

      const courseLessons = await storage.getLessonsByCourse(lesson.courseId);
      const userProgress = await storage.getLessonProgressByUser(userId);
      const completedLessonIds = new Set(
        userProgress
          .filter((p) => p.completed && courseLessons.some((l) => l.id === p.lessonId))
          .map((p) => p.lessonId)
      );

      completedLessonIds.add(id);

      const completedCount = completedLessonIds.size;
      const progressPercent = Math.round((completedCount / courseLessons.length) * 100);

      const courseProgressUpdate: any = {
        userId,
        courseId: lesson.courseId,
        completedLessons: completedCount,
        totalLessons: courseLessons.length,
        progressPercent,
      };

      if (progressPercent === 100) {
        courseProgressUpdate.completedAt = new Date();
        courseProgressUpdate.certificateIssued = true;
      }

      await storage.upsertCourseProgress(courseProgressUpdate);

      res.json({ success: true, progressPercent });
    } catch (error) {
      console.error("Error completing lesson:", error);
      res.status(500).json({ message: "Failed to complete lesson" });
    }
  });

  // Dashboard
  app.get("/api/dashboard", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;

      let profile = await storage.getUserProfile(userId);
      if (!profile) {
        profile = await storage.createUserProfile({
          userId,
          role: "student",
        });
      }

      const subscription = await storage.getActiveSubscription(userId);
      const userPurchases = await storage.getPurchasesByUser(userId);
      const userCourseProgress = await storage.getCourseProgressByUser(userId);

      const enrolledCourseIds = new Set([
        ...userPurchases.map((p) => p.courseId),
      ]);

      if (subscription) {
        const allCourses = await storage.getCourses({ isPublished: true });
        allCourses.forEach((c) => enrolledCourseIds.add(c.id));
      }

      const enrolledCourses = await Promise.all(
        Array.from(enrolledCourseIds).map(async (courseId) => {
          const course = await storage.getCourse(courseId);
          if (!course) return null;

          const lessonList = await storage.getLessonsByCourse(courseId);
          const progress = userCourseProgress.find((p) => p.courseId === courseId);

          return {
            ...course,
            lessonCount: lessonList.length,
            progress: progress ? {
              completedLessons: progress.completedLessons || 0,
              totalLessons: progress.totalLessons || lessonList.length,
              progressPercent: progress.progressPercent || 0,
              certificateIssued: progress.certificateIssued || false,
              certificateUrl: progress.certificateUrl,
            } : null,
          };
        })
      );

      const validCourses = enrolledCourses.filter(Boolean);

      const completedCourses = validCourses.filter(
        (c: any) => c?.progress?.progressPercent === 100
      ).length;

      const certificatesEarned = validCourses.filter(
        (c: any) => c?.progress?.certificateIssued
      ).length;

      res.json({
        enrolledCourses: validCourses,
        subscription: subscription || null,
        profile: {
          role: profile.role,
          hasSubscription: !!subscription,
        },
        stats: {
          totalCourses: validCourses.length,
          completedCourses,
          totalLearningTime: 0,
          certificatesEarned,
        },
      });
    } catch (error) {
      console.error("Error fetching dashboard:", error);
      res.status(500).json({ message: "Failed to fetch dashboard" });
    }
  });

  // Instructor Dashboard
  app.get("/api/instructor/dashboard", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;

      const instructorCourses = await storage.getCourses({ instructorId: userId });

      const coursesWithStats = await Promise.all(
        instructorCourses.map(async (course) => {
          const lessonList = await storage.getLessonsByCourse(course.id);
          const reviewList = await storage.getReviewsByCourse(course.id);
          const purchaseList = await db
            .select()
            .from(purchases)
            .where(eq(purchases.courseId, course.id));

          const avgRating = reviewList.length > 0
            ? reviewList.reduce((sum, r) => sum + r.rating, 0) / reviewList.length
            : 0;

          const totalRevenue = purchaseList.reduce(
            (sum, p) => sum + parseFloat(p.amount),
            0
          );

          return {
            ...course,
            lessonCount: lessonList.length,
            averageRating: avgRating,
            totalStudents: purchaseList.length,
            totalRevenue,
          };
        })
      );

      const totalStudents = coursesWithStats.reduce(
        (sum, c) => sum + (c.totalStudents || 0),
        0
      );
      const totalRevenue = coursesWithStats.reduce(
        (sum, c) => sum + (c.totalRevenue || 0),
        0
      );
      const avgRating =
        coursesWithStats.filter((c) => c.averageRating > 0).length > 0
          ? coursesWithStats
              .filter((c) => c.averageRating > 0)
              .reduce((sum, c) => sum + c.averageRating, 0) /
            coursesWithStats.filter((c) => c.averageRating > 0).length
          : 0;

      res.json({
        courses: coursesWithStats,
        stats: {
          totalCourses: instructorCourses.length,
          totalStudents,
          totalRevenue,
          averageRating: avgRating,
        },
      });
    } catch (error) {
      console.error("Error fetching instructor dashboard:", error);
      res.status(500).json({ message: "Failed to fetch instructor dashboard" });
    }
  });

  // Become instructor
  app.post("/api/become-instructor", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;

      let profile = await storage.getUserProfile(userId);
      if (!profile) {
        profile = await storage.createUserProfile({
          userId,
          role: "instructor",
        });
      } else {
        profile = await storage.updateUserProfile(userId, { role: "instructor" });
      }

      res.json(profile);
    } catch (error) {
      console.error("Error becoming instructor:", error);
      res.status(500).json({ message: "Failed to upgrade to instructor" });
    }
  });

  // Create subscription
  app.post("/api/subscriptions", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;

      const existingSub = await storage.getActiveSubscription(userId);
      if (existingSub) {
        return res.status(400).json({ message: "Already subscribed" });
      }

      const expiresAt = new Date();
      expiresAt.setMonth(expiresAt.getMonth() + 1);

      const subscription = await storage.createSubscription({
        userId,
        monthlyPrice: "19.00",
        expiresAt,
        isActive: true,
      });

      let profile = await storage.getUserProfile(userId);
      if (profile) {
        await storage.updateUserProfile(userId, {
          hasSubscription: true,
          subscriptionExpiresAt: expiresAt,
        });
      }

      res.json(subscription);
    } catch (error) {
      console.error("Error creating subscription:", error);
      res.status(500).json({ message: "Failed to create subscription" });
    }
  });

  return httpServer;
}
