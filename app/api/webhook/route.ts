import { headers } from "next/headers";
import { NextResponse } from "next/server";

//import { db } from "@/lib/db";

export async function POST(req: Request) {
  const body = await req.text();
  const h = headers();

  try {
    console.log(body);
    console.log(h);
  } catch (error: any) {
    return new NextResponse(`Webhook Error: ${error.message}`, { status: 400 })
  }


  /*if (event.type === "checkout.session.completed") {
      if (!userId || !courseId) {
        return new NextResponse(`Webhook Error: Missing metadata`, { status: 400 });
      }
  
      await db.purchase.create({
        data: {
          courseId: courseId,
          userId: userId,
        }
      });
    } else {
      return new NextResponse(`Webhook Error: Unhandled event type ${event.type}`, { status: 200 })
    }*/

  return new NextResponse(null, { status: 200 });
}

