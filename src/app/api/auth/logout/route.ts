import { NextResponse } from "next/server"
import { revalidatePath } from "next/cache"
import { clearUserSession } from "@/lib/auth"

export async function POST() {
  await clearUserSession()
  revalidatePath("/", "layout")
  return NextResponse.json({ success: true })
}