import { headers } from "next/headers";
import { NextResponse } from "next/server";

import { verifySignature } from "@/actions/verify-signature";
import { payment } from "@/lib/mercadopago";
import { db } from "@/lib/db";

export async function POST(req: Request) {
  const body = await req.json();
  const h = headers();

  try {
    if (!body.type && !body.action) {
      return new NextResponse("Missing Type And Action", { status: 400 })
    }
    const session = await payment(body.data.id);
    const userId = session?.metadata?.user_id;
    const courseId = session?.metadata?.course_id;
    const received = session?.transaction_details?.net_received_amount;
    const total = session?.transaction_amount;
    const verify = verifySignature(h.get("x-signature") as string, h.get("x-request-id") as string, body.data.id)
    if (body.type === "payment" && body.action === "payment.created" && verify) {
      if (!userId || !courseId || !(received || total)) {
        const res = new NextResponse(`Webhook Error: Missing metadata or transaction details`, { status: 400 });
        console.log("Webhook Error: Missing metadata")
        return res
      }

      await db.purchase.create({
        data: {
          courseId: courseId,
          userId: userId,
          received: received,
          total: total,
        },
      });

      const rawCouponCode = session?.metadata?.coupon_code;
      const couponCode =
        typeof rawCouponCode === "string" ? rawCouponCode.trim().toUpperCase() : "";
      if (couponCode) {
        await db.coupon.updateMany({
          where: { code: couponCode },
          data: { usedCount: { increment: 1 } },
        }).catch(err => {
          console.log("[WEBHOOK] Failed to increment coupon count", err);
        });
      }

      const response = new NextResponse("Purchase created", { status: 200 });
      response.headers.set("X-Message", "Purchase created");
      return response;
    } else {
      const res = new NextResponse(`Webhook Error: Unhandled event type ${body.type}`, { status: 404 })
      console.log(`Webhook Error: Unhandled event type ${body.type}`)
      return res
    }
  } catch (error: any) {
    const res = new NextResponse(`Webhook Error: ${error.message}`, { status: 500 })
    console.log(error);
    return res
  }
}
