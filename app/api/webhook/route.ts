import { headers } from "next/headers";
import { NextResponse } from "next/server";

import { verifySignature } from "@/actions/verify-signature"
import { payment } from "@/lib/mercadopago";

import { db } from "@/lib/db";

export async function POST(req: Request) {
  const body = await req.json();
  const h = headers();

  try {
    const session = await payment(body.data.id);
    const userId = session?.metadata?.userId;
    const courseId = session?.metadata?.courseId;
    const verify = verifySignature(h.get("x-signature") as string, h.get("x-request-id") as string, body.data.id)
    if (body.type === "payment" && body.action === "payment.updated" && verify) {
      if (!userId || !courseId) {
        return new NextResponse(`Webhook Error: Missing metadata`, { status: 200 });
      }

      await db.purchase.create({
        data: {
          courseId: courseId,
          userId: userId,
        }
      });
    } else {
      return new NextResponse(`Webhook Error: Unhandled event type ${body.type}`, { status: 200 })
    }
  } catch (error: any) {
    return new NextResponse(`Webhook Error: ${error.message}`, { status: 200 })
  }
  return new NextResponse("Purchase created", { status: 200 });
}

