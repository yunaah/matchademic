import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { setUserSession } from "@/lib/auth"
import { hashPassword } from "@/lib/password"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const fullName = String(body.fullName || "").trim()
    const email = String(body.email || "").trim().toLowerCase()
    const password = String(body.password || "")
    const role = body.role === "LECTURER" ? "LECTURER" : "STUDENT"
    const department = String(body.department || "").trim() || null

    if (!fullName || !email || !password) {
      return NextResponse.json(
        { error: "Nama lengkap, email, dan password wajib diisi." },
        { status: 400 }
      )
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password minimal terdiri dari 6 karakter." },
        { status: 400 }
      )
    }

    const existingUser = await db.user.findUnique({ where: { email } })
    if (existingUser) {
      return NextResponse.json(
        { error: "Email ini sudah terdaftar. Silakan masuk melalui halaman Login." },
        { status: 409 }
      )
    }

    const hashedPassword = hashPassword(password)

    const user = await db.user.create({
      data: {
        email,
        password: hashedPassword,
        fullName,
        role,
        department,
        ...(role === "LECTURER"
          ? {
              lecturerProfile: {
                create: {
                  isVerified: false,
                  department,
                  institution: "Universitas Sumatera Utara",
                },
              },
            }
          : {
              studentProfile: {
                create: {},
              },
            }),
      },
    })

    await setUserSession(user.id)

    const redirectTo =
      user.role === "LECTURER" ? "/lecturer/dashboard" : "/student/dashboard"

    return NextResponse.json({ success: true, redirectTo })
  } catch (error) {
    console.error("Register Error:", error)
    return NextResponse.json(
      { error: "Terjadi kesalahan saat membuat akun. Silakan coba lagi." },
      { status: 500 }
    )
  }
}