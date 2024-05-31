import { NextResponse } from "next/server";
export async function GET(req: Request) {
  try {
    return new NextResponse("Hola", { status: 200 });
  } catch (error) {
    console.log("[CHAPTER_ERROR]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
