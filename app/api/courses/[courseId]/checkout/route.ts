import { currentUser } from "@clerk/nextjs";
import { NextResponse } from "next/server";

import { db } from "@/lib/db";
import { MPReturnState, MPItem, checkout } from "@/lib/mercadopago";

export async function POST(
  req: Request,
  { params }: { params: { courseId: string } }
) {
  try {
    const user = await currentUser();

    if (!user || !user.id || !user.emailAddresses?.[0]?.emailAddress) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const course = await db.course.findUnique({
      where: {
        id: params.courseId,
        isPublished: true,
      },
    });

    const purchase = await db.purchase.findUnique({
      where: {
        userId_courseId: {
          userId: user.id,
          courseId: params.courseId,
        },
      },
    });

    if (purchase) {
      return new NextResponse("Already purchased", { status: 400 });
    }

    if (!course) {
      return new NextResponse("Not found", { status: 404 });
    }

    let finalPrice = course.price ?? 0;
    let couponCode: string | null = null;

    try {
      const body = await req.json();
      couponCode =
        typeof body.couponCode === "string" && body.couponCode.trim()
          ? body.couponCode.trim().toUpperCase()
          : null;
    } catch {
      couponCode = null;
    }

    if (couponCode) {
      const coupon = await db.coupon.findUnique({
        where: {
          code: couponCode,
        },
      });

      if (coupon && coupon.isActive) {
        const isExpired = coupon.expiresAt && new Date(coupon.expiresAt) < new Date();
        const isLimitReached = coupon.maxUses && coupon.usedCount >= coupon.maxUses;

        if (!isExpired && !isLimitReached) {
          finalPrice = finalPrice * (1 - coupon.discount / 100);
        }
      }
    }

    const items: MPItem[] = [
      {
        quantity: 1,
        unit_price: finalPrice,
        title: course.title,
        id: course.id,
      },
    ];

    const session = await checkout({
      items,
      back_urls: {
        success: `${process.env.NEXT_PUBLIC_APP_URL}/courses/${course.id}?success=1`,
        failure: `${process.env.NEXT_PUBLIC_APP_URL}/courses/${course.id}?canceled=1`,
        pending: `${process.env.NEXT_PUBLIC_APP_URL}/courses/${course.id}?pending=1`,
      },
      auto_return: MPReturnState.approved,
      notification_url: process.env.MERCADOPAGO_WEBHOOK_URL ?? "",
      metadata: {
        userId: user.id,
        courseId: params.courseId,
        couponCode: couponCode || "",
      },
    });

    console.log("Mercadopago Checkout session created:", session.init_point);

    return NextResponse.json({ url: session.init_point });
  } catch (error) {
    console.log("[COURSE_ID_CHECKOUT]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
