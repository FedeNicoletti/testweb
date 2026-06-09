import { auth } from "@clerk/nextjs";
import { NextResponse } from "next/server";

import { db } from "@/lib/db";
import { isTeacher } from "@/lib/teacher";

export async function GET(req: Request) {
  try {
    const { userId } = auth();

    if (!userId || !isTeacher(userId)) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const coupons = await db.coupon.findMany({
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(coupons);
  } catch (error) {
    console.log("[COUPONS_GET]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { userId } = auth();

    if (!userId || !isTeacher(userId)) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const { code, discount, expiresAt, maxUses } = await req.json();

    if (!code || typeof discount !== "number") {
      return new NextResponse("Code and discount are required", { status: 400 });
    }

    if (discount < 0 || discount > 100) {
      return new NextResponse("Discount must be between 0 and 100", { status: 400 });
    }

    const existingCoupon = await db.coupon.findUnique({
      where: {
        code: code.trim().toUpperCase(),
      },
    });

    if (existingCoupon) {
      return new NextResponse("Code already exists", { status: 400 });
    }

    const coupon = await db.coupon.create({
      data: {
        code: code.trim().toUpperCase(),
        discount,
        expiresAt: expiresAt ? new Date(expiresAt) : null,
        maxUses: maxUses || null,
      },
    });

    return NextResponse.json(coupon);
  } catch (error) {
    console.log("[COUPONS_POST]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
