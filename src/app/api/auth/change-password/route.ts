import { NextRequest, NextResponse } from "next/server"
import { cookies } from "next/headers"
import { scryptSync, randomBytes, timingSafeEqual } from "node:crypto"
import { db } from "@/lib/db"

function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, key] = storedHash.split(":")
  if (!salt || !key) return false
  const keyBuffer = Buffer.from(key, "hex")
  const derivedKey = scryptSync(password, salt, 64)
  if (keyBuffer.length !== derivedKey.length) return false
  return timingSafeEqual(keyBuffer, derivedKey)
}

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex")
  const derivedKey = scryptSync(password, salt, 64).toString("hex")
  return `${salt}:${derivedKey}`
}

export async function POST(req: NextRequest) {
  try {
    const cookieStore = await cookies()
    const rawUserId = cookieStore.get("matchademic_user_id")?.value

    if (!rawUserId) {
      return NextResponse.json(
        { error: "Sesi berakhir. Silakan login ulang." },
        { status: 401 }
      )
    }

    const { currentPassword, newPassword, confirmPassword } = await req.json()

    if (!newPassword || newPassword.length < 6) {
      return NextResponse.json(
        { error: "Password baru minimal terdiri dari 6 karakter." },
        { status: 400 }
      )
    }

    if (newPassword !== confirmPassword) {
      return NextResponse.json(
        { error: "Konfirmasi password baru tidak cocok." },
        { status: 400 }
      )
    }

    const parsedId = /^\d+$/.test(rawUserId) ? Number(rawUserId) : rawUserId

    const user: any = await (db.user as any).findUnique({
      where: { id: parsedId },
    })

    if (!user) {
      return NextResponse.json(
        { error: "Pengguna tidak ditemukan." },
        { status: 404 }
      )
    }

    const existingPassword = user.password ?? user.passwordHash ?? null

    // Jika user sudah memiliki password sebelumnya, wajib verifikasi password lama
    if (existingPassword) {
      if (!currentPassword) {
        return NextResponse.json(
          { error: "Masukkan password lama Anda terlebih dahulu." },
          { status: 400 }
        )
      }

      const isValid = verifyPassword(currentPassword, existingPassword)
      if (!isValid) {
        return NextResponse.json(
          { error: "Password lama yang Anda masukkan salah." },
          { status: 400 }
        )
      }
    }

    const hashedNewPassword = hashPassword(newPassword)
    const passwordField = "passwordHash" in user ? "passwordHash" : "password"

    await (db.user as any).update({
      where: { id: user.id },
      data: { [passwordField]: hashedNewPassword },
    })

    return NextResponse.json({
      success: true,
      message: existingPassword
        ? "Password berhasil diperbarui."
        : "Password berhasil dibuat! Sekarang Anda juga bisa login menggunakan email & password.",
    })
  } catch (error) {
    console.error("Change Password Error:", error)
    return NextResponse.json(
      { error: "Terjadi kesalahan pada server saat mengubah password." },
      { status: 500 }
    )
  }
}