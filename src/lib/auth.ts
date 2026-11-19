import { cache } from "react"
import { cookies } from "next/headers"
import { db } from "@/lib/db"

const SESSION_COOKIE = "matchademic_user_id"

export const getCurrentUser = cache(async () => {
  const cookieStore = await cookies()
  const userId = cookieStore.get(SESSION_COOKIE)?.value

  if (userId) {
    const user = await db.user.findUnique({
      where: { id: userId },
      include: {
        studentProfile: true,
        lecturerProfile: true,
      },
    })
    if (user) return user
  }

  // Fallback default jika belum login (ambil Yuna secara spesifik berdasarkan email)
  return await db.user.findUnique({
    where: { email: "yuna.shabrina@student.ac.id" },
    include: {
      studentProfile: true,
      lecturerProfile: true,
    },
  })
})

export async function setUserSession(userId: string) {
  const cookieStore = await cookies()
  cookieStore.set(SESSION_COOKIE, userId, {
    httpOnly: true,
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 7 hari
  })
}

export async function clearUserSession() {
  const cookieStore = await cookies()
  cookieStore.delete(SESSION_COOKIE)
}