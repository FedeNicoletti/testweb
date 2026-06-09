import { NextResponse } from "next/server";

import { db } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const { code } = await req.json();

    if (!code || typeof code !== "string") {
      return NextResponse.json(
        { valid: false, error: "Code is required" },
        { status: 400 }
      );
    }

    const coupon = await db.coupon.findUnique({
      where: {
        code: code.trim().toUpperCase(),
      },
    });

    if (!coupon) {
      return NextResponse.json({ valid: false, error: "Invalid code" });
    }

    if (!coupon.isActive) {
      return NextResponse.json({ valid: false, error: "This code is no longer active" });
    }

    if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) {
      return NextResponse.json({ valid: false, error: "This code has expired" });
    }

    if (coupon.maxUses && coupon.usedCount >= coupon.maxUses) {
      return NextResponse.json({ valid: false, error: "This code has reached its usage limit" });
    }

    return NextResponse.json({
      valid: true,
      discount: coupon.discount,
    });
  } catch (error) {
    console.log("[COUPON_VALIDATE]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
