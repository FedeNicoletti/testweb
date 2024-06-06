import { headers } from "next/headers";
import { NextResponse } from "next/server";

import { verifySignature } from "@/actions/verify-signature"
import { payment } from "@/lib/mercadopago";

import { db } from "@/lib/db";

export async function POST(req: Request) {
  const body = await req.json();
  const h = headers();

  try {
    console.log("data", body)
    const session = await payment(body.data.id);
    const userId = session?.metadata?.userId;
    const courseId = session?.metadata?.courseId;
    const verify = verifySignature(h.get("x-signature") as string, h.get("x-request-id") as string, body.data.id)
    if (body.type === "payment" && body.action === "payment.updated" && verify) {
      if (!userId || !courseId) {
        const res = new NextResponse(`Webhook Error: Missing metadata`, { status: 201 });
        console.log("Webhook Error: Missing metadata")
        res.headers.set("X-Message", "Webhook Error: Missing metadata");
        return res
      }

      await db.purchase.create({
        data: {
          courseId: courseId,
          userId: userId,
        }
      });
    } else {
      const res = new NextResponse(`Webhook Error: Unhandled event type ${body.type}`, { status: 201 })
      console.log(`Webhook Error: Unhandled event type ${body.type}`)
      res.headers.set("X-Message", "Webhook Error: Unhandled event or verification failed");
      return res
    }
  } catch (error: any) {
    const res = new NextResponse(`Webhook Error: ${error.message}`, { status: 201 })
    console.log(`Webhook Error: ${error.message}`);
    res.headers.set("X-Message", `Webhook Error: ${error.message}`);
    return res
  }
  const res = new NextResponse("Purchase created", { status: 200 });
  return res
}

