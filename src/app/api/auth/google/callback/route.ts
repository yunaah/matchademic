import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const code = searchParams.get("code")
  const stateParam = searchParams.get("state")
  const errorParam = searchParams.get("error")

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"

  if (errorParam || !code) {
    return NextResponse.redirect(`${baseUrl}/login?error=google_oauth_cancelled`)
  }

  // Decode state (mode: "login" | "register", role: "STUDENT" | "LECTURER")
  let role: "STUDENT" | "LECTURER" = "STUDENT"

  if (stateParam) {
    try {
      const decoded = JSON.parse(
        Buffer.from(stateParam, "base64url").toString("utf-8")
      )
      if (decoded.role === "LECTURER" || decoded.role === "STUDENT") {
        role = decoded.role
      }
    } catch {
      // Gunakan default STUDENT jika state tidak valid
    }
  }

  try {
    // 1. Tukar authorization code dengan access_token Google
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID!,
        client_secret: process.env.GOOGLE_CLIENT_SECRET!,
        redirect_uri: `${baseUrl}/api/auth/google/callback`,
        grant_type: "authorization_code",
      }),
    })

    const tokenData = await tokenRes.json()

    if (!tokenRes.ok || !tokenData.access_token) {
      console.error("Google Token Error:", tokenData)
      return NextResponse.redirect(`${baseUrl}/login?error=google_token_failed`)
    }

    // 2. Ambil data profil user dari Google
    const profileRes = await fetch(
      "https://www.googleapis.com/oauth2/v2/userinfo",
      {
        headers: {
          Authorization: `Bearer ${tokenData.access_token}`,
        },
      }
    )

    const profile = await profileRes.json()

    if (!profileRes.ok || !profile.email) {
      return NextResponse.redirect(`${baseUrl}/login?error=google_profile_failed`)
    }

    const email = profile.email.toLowerCase().trim()
    const fullName = profile.name || email.split("@")[0]

    // 3. Cek apakah email sudah terdaftar di database
    let user = await db.user.findUnique({
      where: { email },
      include: {
        studentProfile: true,
        lecturerProfile: true,
      },
    })

    if (!user) {
      // Buat user baru sekaligus relasi profil sesuai role yang dipilih saat daftar
      user = await db.user.create({
        data: {
          email,
          fullName,
          role,
          avatarUrl: profile.picture || null,
          institution: "Universitas Sumatera Utara",
          ...(role === "STUDENT"
            ? {
                studentProfile: {
                  create: {
                    parsedSkills: [],
                  },
                },
              }
            : {
                lecturerProfile: {
                  create: {
                    institution: "Universitas Sumatera Utara",
                    isVerified: false,
                  },
                },
              }),
        },
        include: {
          studentProfile: true,
          lecturerProfile: true,
        },
      })
    } else if (!user.avatarUrl && profile.picture) {
      // Sinkronkan foto profil Google jika user lama belum punya avatarUrl
      user = await db.user.update({
        where: { id: user.id },
        data: { avatarUrl: profile.picture },
        include: {
          studentProfile: true,
          lecturerProfile: true,
        },
      })
    }

    // 4. Tentukan tujuan dashboard sesuai role
    let redirectPath = "/student/dashboard"
    if (user.role === "LECTURER") {
      redirectPath = "/lecturer/dashboard"
    } else if (user.role === "ADMIN") {
      redirectPath = "/admin/dashboard"
    }

    // 5. Simpan cookie sesi matchademic_user_id lalu masuk ke portal
    const response = NextResponse.redirect(`${baseUrl}${redirectPath}`)
    response.cookies.set("matchademic_user_id", user.id, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 7 hari
    })

    return response
  } catch (err) {
    console.error("Google OAuth Callback Error:", err)
    return NextResponse.redirect(`${baseUrl}/login?error=google_server_error`)
  }
}