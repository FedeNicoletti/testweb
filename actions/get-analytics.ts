"use server";

import { db } from "@/lib/db";
import { Course, Purchase } from "@prisma/client";

type PurchaseWithCourse = Purchase & {
  course: Course;
};

type DateRange = {
  from?: Date;
  to?: Date;
};

const groupByCourse = (purchases: PurchaseWithCourse[]) => {
  const grouped: { [courseTitle: string]: number } = {};

  purchases.forEach((purchase) => {
    const courseTitle = purchase.course.title;
    if (!grouped[courseTitle]) {
      grouped[courseTitle] = 0;
    }
    if (!purchase.total) {
      grouped[courseTitle] += purchase.course.price!;
    } else {
      grouped[courseTitle] += purchase.total!;
    }
  });

  return grouped;
};

export const getAnalytics = async (userId: string, dateRange?: DateRange) => {
  try {
    const whereClause: any = {
      course: {
        userId: userId
      }
    };

    if (dateRange?.from || dateRange?.to) {
      whereClause.createdAt = {};
      if (dateRange.from) whereClause.createdAt.gte = dateRange.from;
      if (dateRange.to) whereClause.createdAt.lte = dateRange.to;
    }

    const purchases = await db.purchase.findMany({
      where: whereClause,
      include: {
        course: true,
      }
    });

    const groupedEarnings = groupByCourse(purchases);
    const data = Object.entries(groupedEarnings).map(([courseTitle, total]) => ({
      name: courseTitle,
      total: total,
    }));

    const totalRevenue = data.reduce((acc, curr) => acc + curr.total, 0);
    const totalSales = purchases.length;

    const courseIds = Array.from(new Set(purchases.map(p => p.courseId)));

    const coursesWithChapters = await db.course.findMany({
      where: { id: { in: courseIds } },
      include: {
        chapters: {
          where: { isPublished: true },
          select: { id: true }
        }
      }
    });

    const courseMap = new Map(coursesWithChapters.map(c => [c.id, c]));

    const progressEntries: { userId: string; chapterId: string }[] = courseIds.length > 0
      ? await db.userProgress.findMany({
          where: {
            chapterId: {
              in: coursesWithChapters.flatMap(c => c.chapters.map(ch => ch.id))
            },
            isCompleted: true
          },
          select: { userId: true, chapterId: true }
        })
      : [];

    const progressMap = new Map<string, Map<string, number>>();
    for (const entry of progressEntries) {
      if (!progressMap.has(entry.userId)) {
        progressMap.set(entry.userId, new Map());
      }
      const userMap = progressMap.get(entry.userId)!;
      for (const course of coursesWithChapters) {
        if (course.chapters.some(ch => ch.id === entry.chapterId)) {
          const current = userMap.get(course.id) || 0;
          userMap.set(course.id, current + 1);
        }
      }
    }

    const completionRates = courseIds.map(courseId => {
      const course = courseMap.get(courseId);
      if (!course || course.chapters.length === 0) {
        return { courseTitle: course?.title || "Unknown", rate: 0 };
      }
      const coursePurchases = purchases.filter(p => p.courseId === courseId);
      const completedStudents = coursePurchases.filter(p => {
        const userProgress = progressMap.get(p.userId)?.get(courseId) || 0;
        return userProgress === course.chapters.length;
      }).length;
      const rate = coursePurchases.length > 0
        ? (completedStudents / coursePurchases.length) * 100
        : 0;
      return { courseTitle: course.title, rate: Math.round(rate) };
    });

    const activeStudents = courseIds.map(courseId => {
      const course = courseMap.get(courseId);
      if (!course || course.chapters.length === 0) {
        return { courseTitle: course?.title || "Unknown", count: 0 };
      }
      const coursePurchases = purchases.filter(p => p.courseId === courseId);
      const count = coursePurchases.filter(p => {
        const userProgress = progressMap.get(p.userId)?.get(courseId) || 0;
        return userProgress > 0 && userProgress < course.chapters.length;
      }).length;
      return { courseTitle: course.title, count };
    });

    let comparison = {
      previousRevenue: 0,
      previousSales: 0,
      revenueChange: 0,
      salesChange: 0,
    };

    if (dateRange?.from && dateRange?.to) {
      const duration = dateRange.to.getTime() - dateRange.from.getTime();
      const previousFrom = new Date(dateRange.from.getTime() - duration);
      const previousTo = new Date(dateRange.from.getTime() - 1);

      const previousPurchases = await db.purchase.findMany({
        where: {
          course: { userId: userId },
          createdAt: {
            gte: previousFrom,
            lte: previousTo,
          }
        },
        include: { course: true }
      });

      const previousGrouped = groupByCourse(previousPurchases);
      const previousRevenue = Object.values(previousGrouped).reduce((sum, val) => sum + val, 0);
      const previousSales = previousPurchases.length;

      comparison = {
        previousRevenue,
        previousSales,
        revenueChange: previousRevenue > 0 ? ((totalRevenue - previousRevenue) / previousRevenue) * 100 : 0,
        salesChange: previousSales > 0 ? ((totalSales - previousSales) / previousSales) * 100 : 0,
      };
    }

    return {
      data,
      totalRevenue,
      totalSales,
      completionRates,
      activeStudents,
      comparison,
    };
  } catch (error) {
    console.log("[GET_ANALYTICS]", error);
    return {
      data: [],
      totalRevenue: 0,
      totalSales: 0,
      completionRates: [],
      activeStudents: [],
      comparison: {
        previousRevenue: 0,
        previousSales: 0,
        revenueChange: 0,
        salesChange: 0,
      },
    };
  }
};
