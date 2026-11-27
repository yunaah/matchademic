import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { setUserSession } from "@/lib/auth"
import { verifyPassword } from "@/lib/password"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const email = String(body.email || "").trim().toLowerCase()
    const password = String(body.password || "")

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email dan password wajib diisi." },
        { status: 400 }
      )
    }

    const user = await db.user.findUnique({ where: { email } })
    if (!user) {
      return NextResponse.json(
        { error: "Email tidak ditemukan. Silakan daftar terlebih dahulu." },
        { status: 401 }
      )
    }

    if (!user.password) {
      return NextResponse.json(
        {
          error:
            "Akun ini terdaftar menggunakan Google. Silakan klik tombol 'Masuk dengan Google' di bawah.",
        },
        { status: 400 }
      )
    }

    const isValid = verifyPassword(password, user.password)
    if (!isValid) {
      return NextResponse.json(
        { error: "Password yang Anda masukkan salah." },
        { status: 401 }
      )
    }

    await setUserSession(user.id)

    const redirectTo =
      user.role === "ADMIN"
        ? "/admin/dashboard"
        : user.role === "LECTURER"
        ? "/lecturer/dashboard"
        : "/student/dashboard"

    return NextResponse.json({ success: true, redirectTo })
  } catch (error) {
    console.error("Login Error:", error)
    return NextResponse.json(
      { error: "Terjadi gangguan pada server saat login." },
      { status: 500 }
    )
  }
}