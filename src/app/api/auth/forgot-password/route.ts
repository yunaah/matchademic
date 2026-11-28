import { NextRequest, NextResponse } from "next/server"
import { createHmac, randomInt } from "node:crypto"
import nodemailer from "nodemailer"
import { db } from "@/lib/db"

const OTP_SECRET = process.env.GOOGLE_CLIENT_SECRET || "matchademic-otp-secret-key"

export function signOtpPayload(email: string, otp: string, expiresAt: number): string {
  const payload = `${email.toLowerCase()}|${otp}|${expiresAt}`
  const signature = createHmac("sha256", OTP_SECRET).update(payload).digest("hex")
  return Buffer.from(`${payload}|${signature}`).toString("base64url")
}

export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json()
    const cleanEmail = String(email || "").trim().toLowerCase()

    if (!cleanEmail) {
      return NextResponse.json({ error: "Masukkan alamat email Anda." }, { status: 400 })
    }

    const user: any = await (db.user as any).findUnique({
      where: { email: cleanEmail },
    })

    if (!user) {
      return NextResponse.json(
        { error: "Email tidak terdaftar di sistem MatchAdemic." },
        { status: 404 }
      )
    }

    // Generate 6-digit OTP & berlaku 10 menit
    const otp = String(randomInt(100000, 999999))
    const expiresAt = Date.now() + 10 * 60 * 1000
    const verificationToken = signOtpPayload(cleanEmail, otp, expiresAt)

    const smtpUser = process.env.SMTP_EMAIL
    const smtpPass = process.env.SMTP_APP_PASSWORD

    if (smtpUser && smtpPass) {
      const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: smtpUser,
          pass: smtpPass.replace(/\s+/g, ""),
        },
      })

      await transporter.sendMail({
        from: `"MatchAdemic Security" <${smtpUser}>`,
        to: cleanEmail,
        subject: `${otp} adalah Kode Verifikasi Reset Password MatchAdemic`,
        html: `
          <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 16px;">
            <h2 style="color: #5F7A65; margin-bottom: 8px;">Reset Password MatchAdemic</h2>
            <p style="color: #475569; font-size: 14px; line-height: 1.6;">
              Halo <strong>${user.fullName || user.name || "Pengguna"}</strong>, gunakan kode verifikasi di bawah ini untuk mengatur ulang kata sandi akun Anda:
            </p>
            <div style="margin: 24px 0; padding: 16px; background: #f1f5f2; border-radius: 12px; text-align: center; font-size: 28px; font-weight: 700; letter-spacing: 8px; color: #3F5344;">
              ${otp}
            </div>
            <p style="color: #64748b; font-size: 12px;">
              Kode ini berlaku selama <strong>10 menit</strong>. Jangan bagikan kode ini kepada siapa pun.
            </p>
          </div>
        `,
      })
    } else {
      // Fallback di terminal saat testing lokal jika SMTP belum diisi
      console.log(`\n[DEV OTP RESET PASSWORD] Email: ${cleanEmail} | KODE OTP: ${otp}\n`)
    }

    return NextResponse.json({
      success: true,
      verificationToken,
      message: smtpUser && smtpPass
        ? `Kode verifikasi 6 digit telah dikirim ke ${cleanEmail}.`
        : `Mode Dev: SMTP belum diset, cek kode OTP di terminal server (${cleanEmail}).`,
    })
  } catch (error) {
    console.error("Forgot Password Error:", error)
    return NextResponse.json(
      { error: "Gagal mengirim kode verifikasi ke email. Periksa konfigurasi SMTP." },
      { status: 500 }
    )
  }
}