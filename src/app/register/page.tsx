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
import {
  GraduationCap,
  BookOpen,
  ShieldAlert,
  AlertCircle,
  Eye,
  EyeOff,
  Loader2,
} from "lucide-react"

function RegisterFormContent() {
  const searchParams = useSearchParams()
  const notice = searchParams.get("notice")

  const [selectedRole, setSelectedRole] = useState<"STUDENT" | "LECTURER">("STUDENT")
  const [fullName, setFullName] = useState("")
  const [department, setDepartment] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (loading) return
    setLoading(true)
    setErrorMsg(null)

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          department,
          email,
          password,
          role: selectedRole,
        }),
      })

      const data = await res.json()
      if (!res.ok) {
        setErrorMsg(data.error || "Gagal mendaftarkan akun.")
        setLoading(false)
        return
      }

      window.location.href = data.redirectTo
    } catch {
      setErrorMsg("Terjadi kesalahan jaringan. Silakan coba lagi.")
      setLoading(false)
    }
  }

  return (
    <div className="w-full max-w-md space-y-5 py-6">
      <div className="flex flex-col items-center text-center space-y-2">
        <Link href="/">
          <MatchAdemicLogo size="lg" />
        </Link>
        <p className="text-xs text-slate-500">
          Buat akun untuk mulai berkolaborasi riset &amp; kompetisi
        </p>
      </div>

      {notice === "unregistered" && (
        <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-2.5 text-amber-800">
          <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
          <p className="text-xs leading-relaxed">
            Akun Google Anda belum terdaftar. Pilih peran di bawah lalu daftar lewat Google atau isi formulir manual.
          </p>
        </div>
      )}

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex items-center gap-2.5 text-rose-700">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <p className="text-xs">{errorMsg}</p>
        </div>
      )}

      <Card className="border-slate-200/90 shadow-sm bg-white rounded-2xl">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-bold text-slate-900">
            Daftar Akun Baru
          </CardTitle>
          <CardDescription className="text-xs text-slate-500">
            Pilih peran Anda terlebih dahulu sebelum mendaftar.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* PILIHAN ROLE */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setSelectedRole("STUDENT")}
              className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer space-y-1.5 ${
                selectedRole === "STUDENT"
                  ? "border-[#5F7A65] bg-[#5F7A65]/5 ring-1 ring-[#5F7A65]"
                  : "border-slate-200 hover:border-slate-300"
              }`}
            >
              <div
                className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                  selectedRole === "STUDENT"
                    ? "bg-[#5F7A65] text-white"
                    : "bg-slate-100 text-slate-500"
                }`}
              >
                <GraduationCap className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900">Mahasiswa</p>
                <p className="text-[10px] text-slate-500 leading-snug">
                  Lamar riset &amp; cari tim lomba
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setSelectedRole("LECTURER")}
              className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer space-y-1.5 ${
                selectedRole === "LECTURER"
                  ? "border-[#5F7A65] bg-[#5F7A65]/5 ring-1 ring-[#5F7A65]"
                  : "border-slate-200 hover:border-slate-300"
              }`}
            >
              <div
                className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                  selectedRole === "LECTURER"
                    ? "bg-[#5F7A65] text-white"
                    : "bg-slate-100 text-slate-500"
                }`}
              >
                <BookOpen className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900">Dosen</p>
                <p className="text-[10px] text-slate-500 leading-snug">
                  Buka riset &amp; seleksi asisten
                </p>
              </div>
            </button>
          </div>

          {/* FORM MANUAL EMAIL & PASSWORD */}
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">
                Nama Lengkap {selectedRole === "LECTURER" && "& Gelar"}
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder={
                  selectedRole === "LECTURER"
                    ? "Contoh: Dr. Budi Santoso, S.Kom., M.Kom."
                    : "Contoh: Yuna Dhuha Shabrina"
                }
                className="w-full h-10 px-3 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5F7A65]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">
                Program Studi
              </label>
              <input
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                placeholder="Contoh: Teknologi Informasi"
                className="w-full h-10 px-3 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5F7A65]"
              />
            </div>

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
              <label className="text-xs font-semibold text-slate-700">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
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
              Daftar sebagai {selectedRole === "STUDENT" ? "Mahasiswa" : "Dosen"}
            </button>
          </form>

          {/* PEMISAH OPSI GOOGLE */}
          <div className="relative flex items-center py-1">
            <div className="flex-grow border-t border-slate-200" />
            <span className="shrink mx-3 text-[11px] text-slate-400">
              atau daftar cepat dengan
            </span>
            <div className="flex-grow border-t border-slate-200" />
          </div>

          <a
            href={`/api/auth/google?mode=register&role=${selectedRole}`}
            className="w-full h-10 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 hover:border-[#5F7A65] text-slate-700 font-semibold text-xs flex items-center justify-center gap-2.5 transition-all"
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
            Google ({selectedRole === "STUDENT" ? "Mahasiswa" : "Dosen"})
          </a>

          <p className="text-center text-xs text-slate-500 pt-1">
            Sudah punya akun?{" "}
            <Link href="/login" className="font-bold text-[#5F7A65] hover:underline">
              Masuk di sini
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  )
}

export default function RegisterPage() {
  return (
    <div className="min-h-screen bg-[#FAF9F6] flex flex-col items-center justify-center p-4">
      <Suspense fallback={<div className="text-xs text-slate-400">Memuat...</div>}>
        <RegisterFormContent />
      </Suspense>
    </div>
  )
}