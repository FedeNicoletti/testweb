import { auth } from "@clerk/nextjs";
import { NextResponse } from "next/server";

import { db } from "@/lib/db";

export async function GET(
  req: Request,
  { params }: { params: { courseId: string; chapterId: string } }
) {
  try {
    const { userId } = auth();

    if (!userId) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const purchase = await db.purchase.findUnique({
      where: {
        userId_courseId: {
          userId,
          courseId: params.courseId,
        },
      },
    });

    if (!purchase) {
      return new NextResponse("Forbidden", { status: 403 });
    }

    const note = await db.note.findUnique({
      where: {
        userId_chapterId: {
          userId,
          chapterId: params.chapterId,
        },
      },
    });

    return NextResponse.json(note || { content: "" });
  } catch (error) {
    console.log("[NOTES_GET]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}

export async function PUT(
  req: Request,
  { params }: { params: { courseId: string; chapterId: string } }
) {
  try {
    const { userId } = auth();

    if (!userId) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const purchase = await db.purchase.findUnique({
      where: {
        userId_courseId: {
          userId,
          courseId: params.courseId,
        },
      },
    });

    if (!purchase) {
      return new NextResponse("Forbidden", { status: 403 });
    }

    const { content } = await req.json();

    if (typeof content !== "string") {
      return new NextResponse("Invalid content", { status: 400 });
    }

    const note = await db.note.upsert({
      where: {
        userId_chapterId: {
          userId,
          chapterId: params.chapterId,
        },
      },
      update: {
        content,
      },
      create: {
        userId,
        chapterId: params.chapterId,
        content,
      },
    });

    return NextResponse.json(note);
  } catch (error) {
    console.log("[NOTES_PUT]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
