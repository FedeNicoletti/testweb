import { auth } from "@clerk/nextjs";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

import { db } from "@/lib/db";
import { getProgress } from "@/actions/get-progress";

import { DataTable } from "./_components/data-table";
import { columns, StudentData } from "./_components/columns";
import { Button } from "@/components/ui/button";

const StudentsPage = async ({
  params,
}: {
  params: { courseId: string };
}) => {
  const { userId } = auth();

  if (!userId) {
    return redirect("/");
  }

  const course = await db.course.findUnique({
    where: {
      id: params.courseId,
      userId,
    },
    include: {
      chapters: {
        where: {
          isPublished: true,
        },
        select: {
          id: true,
        },
      },
    },
  });

  if (!course) {
    return redirect("/teacher/courses");
  }

  const purchases = await db.purchase.findMany({
    where: {
      courseId: params.courseId,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  const studentsData: StudentData[] = await Promise.all(
    purchases.map(async (purchase) => {
      const profile = await db.profile.findUnique({
        where: {
          userId: purchase.userId,
        },
      });

      const progress = await getProgress(purchase.userId, params.courseId);

      return {
        name: profile?.name || "Unknown",
        email: profile?.email || "Unknown",
        enrolledAt: purchase.createdAt,
        progress: Math.round(progress),
      };
    })
  );

  return (
    <div className="p-6">
      <Link href={`/teacher/courses/${params.courseId}`}>
        <Button variant="ghost" className="mb-4">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to course
        </Button>
      </Link>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Students</h1>
          <p className="text-sm text-slate-500 mt-1">
            {course.title} - {studentsData.length} student(s) enrolled
          </p>
        </div>
      </div>
      <DataTable columns={columns} data={studentsData} />
    </div>
  );
};

export default StudentsPage;
