import { NextRequest, NextResponse } from "next/server"
import { createHmac, scryptSync, randomBytes, timingSafeEqual } from "node:crypto"
import { db } from "@/lib/db"

const OTP_SECRET = process.env.GOOGLE_CLIENT_SECRET || "matchademic-otp-secret-key"

function verifyOtpToken(token: string, email: string, inputOtp: string): { valid: boolean; reason?: string } {
  try {
    const decoded = Buffer.from(token, "base64url").toString("utf8")
    const [tokenEmail, tokenOtp, expiresAtStr, signature] = decoded.split("|")
    if (!tokenEmail || !tokenOtp || !expiresAtStr || !signature) {
      return { valid: false, reason: "Token verifikasi tidak valid." }
    }

    const payload = `${tokenEmail}|${tokenOtp}|${expiresAtStr}`
    const expectedSig = createHmac("sha256", OTP_SECRET).update(payload).digest("hex")

    if (signature.length !== expectedSig.length || !timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSig))) {
      return { valid: false, reason: "Token verifikasi telah dimodifikasi." }
    }

    if (Date.now() > Number(expiresAtStr)) {
      return { valid: false, reason: "Kode verifikasi sudah kedaluwarsa (lebih dari 10 menit). Kirim ulang kode." }
    }

    if (tokenEmail !== email.trim().toLowerCase() || tokenOtp !== inputOtp.trim()) {
      return { valid: false, reason: "Kode verifikasi 6 digit salah." }
    }

    return { valid: true }
  } catch {
    return { valid: false, reason: "Format token verifikasi tidak valid." }
  }
}

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex")
  const derivedKey = scryptSync(password, salt, 64).toString("hex")
  return `${salt}:${derivedKey}`
}

export async function POST(req: NextRequest) {
  try {
    const { email, otp, verificationToken, newPassword, confirmPassword } = await req.json()

    if (!email || !otp || !verificationToken) {
      return NextResponse.json({ error: "Data verifikasi tidak lengkap." }, { status: 400 })
    }

    if (!newPassword || newPassword.length < 6) {
      return NextResponse.json({ error: "Password baru minimal 6 karakter." }, { status: 400 })
    }

    if (newPassword !== confirmPassword) {
      return NextResponse.json({ error: "Konfirmasi password baru tidak cocok." }, { status: 400 })
    }

    const check = verifyOtpToken(verificationToken, email, otp)
    if (!check.valid) {
      return NextResponse.json({ error: check.reason }, { status: 400 })
    }

    const cleanEmail = String(email).trim().toLowerCase()
    const user: any = await (db.user as any).findUnique({
      where: { email: cleanEmail },
    })

    if (!user) {
      return NextResponse.json({ error: "Akun tidak ditemukan." }, { status: 404 })
    }

    const hashedPassword = hashPassword(newPassword)
    const passwordField = "passwordHash" in user ? "passwordHash" : "password"

    await (db.user as any).update({
      where: { id: user.id },
      data: { [passwordField]: hashedPassword },
    })

    return NextResponse.json({
      success: true,
      message: "Password berhasil direset! Silakan login dengan password baru Anda.",
    })
  } catch (error) {
    console.error("Reset Password Error:", error)
    return NextResponse.json({ error: "Terjadi kesalahan saat mereset password." }, { status: 500 })
  }
}