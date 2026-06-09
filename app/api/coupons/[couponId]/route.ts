import { auth } from "@clerk/nextjs";
import { NextResponse } from "next/server";

import { db } from "@/lib/db";
import { isTeacher } from "@/lib/teacher";

export async function PATCH(
  req: Request,
  { params }: { params: { couponId: string } }
) {
  try {
    const { userId } = auth();

    if (!userId || !isTeacher(userId)) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const values = await req.json();

    const ALLOWED_FIELDS = ["code", "discount", "expiresAt", "maxUses", "isActive"];
    const filteredValues: any = {};

    for (const key of ALLOWED_FIELDS) {
      if (values[key] !== undefined) {
        if (key === "code") {
          filteredValues[key] = values[key].trim().toUpperCase();
        } else if (key === "expiresAt") {
          filteredValues[key] = values[key] ? new Date(values[key]) : null;
        } else {
          filteredValues[key] = values[key];
        }
      }
    }

    if (filteredValues.discount !== undefined) {
      if (filteredValues.discount < 0 || filteredValues.discount > 100) {
        return new NextResponse("Discount must be between 0 and 100", { status: 400 });
      }
    }

    if (filteredValues.code) {
      const existingCoupon = await db.coupon.findFirst({
        where: {
          code: filteredValues.code,
          NOT: {
            id: params.couponId,
          },
        },
      });

      if (existingCoupon) {
        return new NextResponse("Code already exists", { status: 400 });
      }
    }

    const coupon = await db.coupon.update({
      where: {
        id: params.couponId,
      },
      data: filteredValues,
    });

    return NextResponse.json(coupon);
  } catch (error) {
    console.log("[COUPON_PATCH]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: { couponId: string } }
) {
  try {
    const { userId } = auth();

    if (!userId || !isTeacher(userId)) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    await db.coupon.delete({
      where: {
        id: params.couponId,
      },
    });

    return new NextResponse("Deleted", { status: 200 });
  } catch (error) {
    console.log("[COUPON_DELETE]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
