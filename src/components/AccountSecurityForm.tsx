"use client"

import { useState } from "react"
import { Lock, Eye, EyeOff, CheckCircle2, AlertCircle, ShieldCheck } from "lucide-react"

interface AccountSecurityFormProps {
  hasPassword: boolean
  email: string
  name: string
}

export function AccountSecurityForm({ hasPassword, email, name }: AccountSecurityFormProps) {
  const [currentPassword, setCurrentPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showPasswords, setShowPasswords] = useState(false)
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState<{ type: "success" | "error"; text: string } | null>(null)
  const [passwordExists, setPasswordExists] = useState(hasPassword)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setStatus(null)
    setLoading(true)

    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword,
          newPassword,
          confirmPassword,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        setStatus({ type: "error", text: data.error || "Gagal menyimpan password." })
      } else {
        setStatus({ type: "success", text: data.message })
        setCurrentPassword("")
        setNewPassword("")
        setConfirmPassword("")
        setPasswordExists(true)
      }
    } catch {
      setStatus({ type: "error", text: "Koneksi gagal. Coba lagi nanti." })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs sm:p-8">
      <div className="mb-6 flex items-center gap-3.5 border-b border-slate-100 pb-5">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#5F7A65]/10 border border-[#5F7A65]/20 text-[#5F7A65]">
          <ShieldCheck className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-base font-bold text-slate-900">Keamanan Akun & Password</h2>
          <p className="text-xs text-slate-500">
            Akun terhubung: <span className="font-semibold text-slate-700">{name}</span> ({email})
          </p>
        </div>
      </div>

      {!passwordExists && (
        <div className="mb-5 rounded-xl border border-[#7C9A82]/30 bg-[#7C9A82]/10 p-4 text-xs leading-relaxed text-[#465C4B]">
          Anda masuk menggunakan <strong>Google OAuth</strong> sehingga belum memiliki password manual. Buat password di bawah ini agar Anda juga dapat masuk menggunakan email dan password.
        </div>
      )}

      {status && (
        <div
          className={`mb-5 flex items-center gap-2.5 rounded-xl border p-3.5 text-sm ${
            status.type === "success"
              ? "border-[#5F7A65]/30 bg-[#5F7A65]/10 text-[#3F5344]"
              : "border-rose-200 bg-rose-50 text-rose-700"
          }`}
        >
          {status.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#5F7A65]" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
          )}
          <span>{status.text}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        {passwordExists && (
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Password Lama
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type={showPasswords ? "text" : "password"}
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Masukkan password saat ini"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pr-10 pl-10 text-sm text-slate-900 transition focus:border-[#5F7A65] focus:bg-white focus:ring-2 focus:ring-[#5F7A65]/15 focus:outline-none"
              />
            </div>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              {passwordExists ? "Password Baru" : "Buat Password Baru"}
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type={showPasswords ? "text" : "password"}
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pr-10 pl-10 text-sm text-slate-900 transition focus:border-[#5F7A65] focus:bg-white focus:ring-2 focus:ring-[#5F7A65]/15 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Konfirmasi Password Baru
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type={showPasswords ? "text" : "password"}
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Ulangi password baru"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pr-10 pl-10 text-sm text-slate-900 transition focus:border-[#5F7A65] focus:bg-white focus:ring-2 focus:ring-[#5F7A65]/15 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPasswords(!showPasswords)}
                className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                aria-label="Tampilkan atau sembunyikan password"
              >
                {showPasswords ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
        </div>

        <div className="flex justify-end border-t border-slate-100 pt-4">
          <button
            type="submit"
            disabled={loading}
            className="rounded-xl bg-[#5F7A65] px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#4E6653] disabled:opacity-50 cursor-pointer"
          >
            {loading
              ? "Menyimpan..."
              : passwordExists
              ? "Perbarui Password"
              : "Simpan Password Baru"}
          </button>
        </div>
      </form>
    </div>
  )
}