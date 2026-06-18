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
    
    const completionRates = await Promise.all(
      courseIds.map(async (courseId) => {
        const course = await db.course.findUnique({
          where: { id: courseId },
          include: {
            chapters: {
              where: { isPublished: true },
              select: { id: true }
            }
          }
        });

        if (!course || course.chapters.length === 0) {
          return { courseTitle: course?.title || "Unknown", rate: 0 };
        }

        const coursePurchases = purchases.filter(p => p.courseId === courseId);
        const completedCount = await Promise.all(
          coursePurchases.map(async (purchase) => {
            const progress = await db.userProgress.count({
              where: {
                userId: purchase.userId,
                chapterId: { in: course.chapters.map(c => c.id) },
                isCompleted: true
              }
            });
            return progress === course.chapters.length ? 1 : 0;
          })
        );

        const completedStudents = completedCount.reduce((sum: number, val: number) => sum + val, 0);
        const rate = coursePurchases.length > 0 
          ? (completedStudents / coursePurchases.length) * 100 
          : 0;

        return { courseTitle: course.title, rate: Math.round(rate) };
      })
    );

    const activeStudents = await Promise.all(
      courseIds.map(async (courseId) => {
        const course = await db.course.findUnique({
          where: { id: courseId },
          include: {
            chapters: {
              where: { isPublished: true },
              select: { id: true }
            }
          }
        });

        if (!course || course.chapters.length === 0) {
          return { courseTitle: course?.title || "Unknown", count: 0 };
        }

        const coursePurchases = purchases.filter(p => p.courseId === courseId);
        const activeCount = await Promise.all(
          coursePurchases.map(async (purchase) => {
            const progress = await db.userProgress.count({
              where: {
                userId: purchase.userId,
                chapterId: { in: course.chapters.map(c => c.id) },
                isCompleted: true
              }
            });
            return progress > 0 && progress < course.chapters.length ? 1 : 0;
          })
        );

        const count = activeCount.reduce((sum: number, val: number) => sum + val, 0);
        return { courseTitle: course.title, count };
      })
    );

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
