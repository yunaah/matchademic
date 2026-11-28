"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  Mail,
  KeyRound,
  Lock,
  Eye,
  EyeOff,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
} from "lucide-react"
import { MatchAdemicIcon } from "@/components/MatchAdemicLogo"

export default function ForgotPasswordPage() {
  const router = useRouter()
  const [step, setStep] = useState<1 | 2>(1)
  const [email, setEmail] = useState("")
  const [otp, setOtp] = useState("")
  const [verificationToken, setVerificationToken] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState<{ type: "success" | "error"; text: string } | null>(null)

  async function handleSendOtp(e: React.FormEvent) {
    e.preventDefault()
    setStatus(null)
    setLoading(true)

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      })
      const data = await res.json()

      if (!res.ok) {
        setStatus({ type: "error", text: data.error || "Gagal mengirim kode." })
      } else {
        setVerificationToken(data.verificationToken)
        setStep(2)
        setStatus({ type: "success", text: data.message })
      }
    } catch {
      setStatus({ type: "error", text: "Koneksi gagal. Coba lagi." })
    } finally {
      setLoading(false)
    }
  }

  async function handleResetPassword(e: React.FormEvent) {
    e.preventDefault()
    setStatus(null)
    setLoading(true)

    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          otp,
          verificationToken,
          newPassword,
          confirmPassword,
        }),
      })
      const data = await res.json()

      if (!res.ok) {
        setStatus({ type: "error", text: data.error || "Gagal mereset password." })
      } else {
        setStatus({ type: "success", text: data.message })
        setTimeout(() => router.push("/login"), 1800)
      }
    } catch {
      setStatus({ type: "error", text: "Koneksi gagal. Coba lagi." })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs sm:p-8">
        {/* Header Logo */}
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#5F7A65]/20 bg-[#5F7A65]/10">
            <MatchAdemicIcon className="h-7 w-8" />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900">
            {step === 1 ? "Lupa Kata Sandi?" : "Verifikasi & Reset Password"}
          </h1>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
            {step === 1
              ? "Masukkan email akun MatchAdemic Anda. Kami akan mengirimkan kode verifikasi 6 digit."
              : `Masukkan kode 6 digit yang dikirim ke ${email} beserta password baru Anda.`}
          </p>
        </div>

        {status && (
          <div
            className={`mb-5 flex items-start gap-2.5 rounded-xl border p-3.5 text-xs leading-relaxed ${
              status.type === "success"
                ? "border-[#5F7A65]/30 bg-[#5F7A65]/10 text-[#3F5344]"
                : "border-rose-200 bg-rose-50 text-rose-700"
            }`}
          >
            {status.type === "success" ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#5F7A65]" />
            ) : (
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
            )}
            <span>{status.text}</span>
          </div>
        )}

        {step === 1 ? (
          <form onSubmit={handleSendOtp} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Email Terdaftar
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@usu.ac.id atau gmail.com"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pr-4 pl-10 text-sm text-slate-900 transition focus:border-[#5F7A65] focus:bg-white focus:ring-2 focus:ring-[#5F7A65]/15 focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full cursor-pointer rounded-xl bg-[#5F7A65] py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#4E6653] disabled:opacity-50"
            >
              {loading ? "Mengirim Kode..." : "Kirim Kode Verifikasi"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleResetPassword} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Kode Verifikasi (6 Digit)
              </label>
              <div className="relative">
                <KeyRound className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                  placeholder="Contoh: 482910"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pr-4 pl-10 text-sm font-semibold tracking-widest text-slate-900 transition focus:border-[#5F7A65] focus:bg-white focus:ring-2 focus:ring-[#5F7A65]/15 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Password Baru
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type={showNewPassword ? "text" : "password"}
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pr-10 pl-10 text-sm text-slate-900 transition focus:border-[#5F7A65] focus:bg-white focus:ring-2 focus:ring-[#5F7A65]/15 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword((prev) => !prev)}
                  className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-slate-400 hover:text-slate-600"
                >
                  {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Konfirmasi Password Baru
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Ulangi password baru"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pr-10 pl-10 text-sm text-slate-900 transition focus:border-[#5F7A65] focus:bg-white focus:ring-2 focus:ring-[#5F7A65]/15 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-slate-400 hover:text-slate-600"
                >
                  {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full cursor-pointer rounded-xl bg-[#5F7A65] py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#4E6653] disabled:opacity-50"
            >
              {loading ? "Menyimpan..." : "Simpan Password Baru"}
            </button>

            <button
              type="button"
              onClick={() => {
                setStep(1)
                setStatus(null)
              }}
              className="w-full cursor-pointer text-center text-xs font-medium text-slate-500 hover:text-[#5F7A65]"
            >
              Kirim ulang kode ke email lain
            </button>
          </form>
        )}

        <div className="mt-6 border-t border-slate-100 pt-4 text-center">
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 transition hover:text-[#5F7A65]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Kembali ke Halaman Login
          </Link>
        </div>
      </div>
    </div>
  )
}