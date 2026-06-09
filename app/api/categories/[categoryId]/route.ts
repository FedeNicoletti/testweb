import { auth } from "@clerk/nextjs";
import { NextResponse } from "next/server";

import { db } from "@/lib/db";
import { isTeacher } from "@/lib/teacher";

export async function PATCH(
  req: Request,
  { params }: { params: { categoryId: string } }
) {
  try {
    const { userId } = auth();

    if (!userId || !isTeacher(userId)) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const { name } = await req.json();

    if (!name || name.trim().length === 0) {
      return new NextResponse("Name is required", { status: 400 });
    }

    const existingCategory = await db.category.findFirst({
      where: {
        name: name.trim(),
        NOT: {
          id: params.categoryId,
        },
      },
    });

    if (existingCategory) {
      return new NextResponse("Category name already exists", { status: 400 });
    }

    const category = await db.category.update({
      where: {
        id: params.categoryId,
      },
      data: {
        name: name.trim(),
      },
    });

    return NextResponse.json(category);
  } catch (error) {
    console.log("[CATEGORY_PATCH]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: { categoryId: string } }
) {
  try {
    const { userId } = auth();

    if (!userId || !isTeacher(userId)) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const coursesUsingCategory = await db.course.count({
      where: {
        categoryId: params.categoryId,
      },
    });

    if (coursesUsingCategory > 0) {
      return new NextResponse(
        `Cannot delete: ${coursesUsingCategory} course(s) use this category`,
        { status: 400 }
      );
    }

    await db.category.delete({
      where: {
        id: params.categoryId,
      },
    });

    return new NextResponse("Deleted", { status: 200 });
  } catch (error) {
    console.log("[CATEGORY_DELETE]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
