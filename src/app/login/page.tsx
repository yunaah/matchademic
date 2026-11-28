"use client"

import React, { useState, Suspense } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { MatchAdemicLogo } from "@/components/MatchAdemicLogo"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { AlertCircle, Eye, EyeOff, Loader2 } from "lucide-react"

const ERROR_MESSAGES: Record<string, string> = {
  google_cancelled: "Proses masuk dengan Google dibatalkan.",
  token_failed: "Gagal memverifikasi sesi Google. Silakan coba lagi.",
  no_email: "Akun Google Anda tidak membagikan alamat email.",
  oauth_error: "Terjadi gangguan saat menghubungkan ke Google.",
  missing_google_config: "Konfigurasi GOOGLE_CLIENT_ID belum diatur di server.",
}

function LoginFormContent() {
  const searchParams = useSearchParams()
  const urlError = searchParams.get("error")

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const displayError =
    formError || (urlError ? ERROR_MESSAGES[urlError] || "Gagal masuk." : null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (loading) return
    setLoading(true)
    setFormError(null)

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      })

      const data = await res.json()
      if (!res.ok) {
        setFormError(data.error || "Email atau password salah.")
        setLoading(false)
        return
      }

      window.location.href = data.redirectTo
    } catch {
      setFormError("Terjadi kesalahan jaringan. Silakan coba lagi.")
      setLoading(false)
    }
  }

  return (
    <div className="w-full max-w-md space-y-5">
      <div className="flex flex-col items-center text-center space-y-2">
        <Link href="/">
          <MatchAdemicLogo size="lg" />
        </Link>
        <p className="text-xs text-slate-500">
          Portal kolaborasi riset dosen &amp; tim kompetisi mahasiswa
        </p>
      </div>

      {displayError && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex items-center gap-2.5 text-rose-700">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <p className="text-xs">{displayError}</p>
        </div>
      )}

      <Card className="border-slate-200/90 shadow-sm bg-white rounded-2xl">
        <CardHeader className="pb-3 text-center">
          <CardTitle className="text-base font-bold text-slate-900">
            Selamat Datang Kembali
          </CardTitle>
          <CardDescription className="text-xs text-slate-500">
            Masuk menggunakan email dan password Anda, atau lanjut dengan Google.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">
                Alamat Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                className="w-full h-10 px-3 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5F7A65]"
              />
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-700">
                  Password
                </label>
                <Link
                  href="/forgot-password"
                  className="text-xs font-semibold text-[#5F7A65] hover:underline"
                >
                  Lupa password?
                </Link>
              </div>

              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan password Anda"
                  className="w-full h-10 pl-3 pr-10 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5F7A65]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-10 rounded-xl bg-[#5F7A65] hover:bg-[#4D6452] text-white font-semibold text-xs flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer disabled:opacity-60"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              Masuk
            </button>
          </form>

          {/* PEMISAH OPSI GOOGLE */}
          <div className="relative flex items-center py-1">
            <div className="flex-grow border-t border-slate-200" />
            <span className="shrink mx-3 text-[11px] text-slate-400">
              atau masuk cepat dengan
            </span>
            <div className="flex-grow border-t border-slate-200" />
          </div>

          <a
            href="/api/auth/google?mode=login"
            className="w-full h-10 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 hover:border-[#5F7A65] text-slate-800 font-semibold text-xs flex items-center justify-center gap-2.5 shadow-xs transition-all"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.1.74-2.51 1.18-4.22 1.18-3.24 0-5.99-2.19-6.97-5.13H1.02v3.14C3.05 21.2 7.24 24 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.03 14.04c-.25-.74-.39-1.54-.39-2.36 0-.82.14-1.62.39-2.36V6.18H1.02C.37 7.47 0 8.93 0 10.48s.37 3.01 1.02 4.3l4.01-3.14Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.79 0 3.41.62 4.68 1.82l3.51-3.51C18.07 1.19 15.3 0 12 0 7.24 0 3.05 2.8 1.02 6.82l4.01 3.14c.98-2.94 3.73-5.21 6.97-5.21Z"
              />
            </svg>
            Masuk dengan Google
          </a>

          <div className="pt-2 border-t border-slate-100 text-center">
            <p className="text-xs text-slate-500">
              Belum memiliki akun di MatchAdemic?{" "}
              <Link
                href="/register"
                className="font-bold text-[#5F7A65] hover:underline"
              >
                Daftar sekarang
              </Link>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-[#FAF9F6] flex flex-col items-center justify-center p-4">
      <Suspense fallback={<div className="text-xs text-slate-400">Memuat...</div>}>
        <LoginFormContent />
      </Suspense>
    </div>
  )
}