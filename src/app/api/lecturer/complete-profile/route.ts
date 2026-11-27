import { NextRequest, NextResponse } from "next/server"
import { cookies } from "next/headers"
import { db } from "@/lib/db"

export async function POST(request: NextRequest) {
  try {
    const cookieStore = await cookies()
    const userId = cookieStore.get("matchademic_user_id")?.value

    if (!userId) {
      return NextResponse.json({ error: "Sesi tidak valid" }, { status: 401 })
    }

    const body = await request.json()
    const fullName = String(body.fullName || "").trim()
    const nip = String(body.nip || "").trim()
    const institution = String(body.institution || "").trim()
    const department = String(body.department || "").trim()

    if (!fullName || !nip || !institution || !department) {
      return NextResponse.json(
        { error: "Nama lengkap, NIP/NIDN, instansi, dan fakultas/prodi wajib diisi." },
        { status: 400 }
      )
    }

    const existingNip = await db.lecturerProfile.findFirst({
      where: {
        nip,
        NOT: { userId },
      },
    })

    if (existingNip) {
      return NextResponse.json(
        { error: "NIP/NIDN tersebut sudah terdaftar pada akun lain." },
        { status: 409 }
      )
    }

    await db.user.update({
      where: { id: userId },
      data: {
        fullName,
        institution,
        department,
        lecturerProfile: {
          upsert: {
            create: {
              nip,
              institution,
              department,
              isVerified: false,
            },
            update: {
              nip,
              institution,
              department,
            },
          },
        },
      },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Complete Lecturer Profile Error:", error)
    return NextResponse.json(
      { error: "Terjadi kesalahan saat menyimpan data identitas." },
      { status: 500 }
    )
  }
}