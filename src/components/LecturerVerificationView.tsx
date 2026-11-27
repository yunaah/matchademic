"use client"

import React, { useState } from "react"
import { useRouter } from "next/navigation"
import {
  Clock,
  ShieldCheck,
  UserCheck,
  Send,
  AlertCircle,
  Mail,
  IdCard,
  GraduationCap,
  Pencil,
} from "lucide-react"

interface LecturerVerificationProps {
  initialData: {
    fullName: string
    email: string
    nip: string
    institution: string
    department: string
  }
}

export function LecturerVerificationView({ initialData }: LecturerVerificationProps) {
  const router = useRouter()

  const [fullName, setFullName] = useState(initialData.fullName)
  const [nip, setNip] = useState(initialData.nip)
  const [institution, setInstitution] = useState(
    initialData.institution || "Universitas Sumatera Utara"
  )
  const [department, setDepartment] = useState(initialData.department)

  // SELALU mulai dari tampilan "form", apapun kondisi datanya
  const [step, setStep] = useState<"form" | "pending">("form")

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    try {
      const res = await fetch("/api/lecturer/complete-profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, nip, institution, department }),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error || "Gagal mengirim data verifikasi.")
        setLoading(false)
        return
      }

      setLoading(false)
      // Baru pindah ke halaman pending setelah dosen klik tombol kirim secara manual
      setStep("pending")
      router.refresh()
    } catch {
      setError("Koneksi bermasalah. Silakan coba lagi.")
      setLoading(false)
    }
  }

  return (
    <div className="min-h-[82vh] flex items-center justify-center p-4">
      <div className="w-full max-w-xl rounded-3xl bg-white border border-slate-200/80 shadow-xl shadow-slate-200/40 p-7 md:p-10">
        {step === "form" ? (
          /* STEP 1: SELALU TAMPIL PERTAMA KALI */
          <div>
            <div className="flex flex-col items-center text-center mb-6">
              <div className="w-14 h-14 rounded-2xl bg-[#EEF3EF] text-[#5F7A65] flex items-center justify-center mb-4">
                <UserCheck className="w-7 h-7" />
              </div>

              <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-semibold bg-[#EEF3EF] text-[#5F7A65] border border-[#DCE6DE] mb-3">
                <ShieldCheck className="w-3.5 h-3.5" /> Konfirmasi Profil Dosen
              </span>

              <h1 className="text-2xl font-bold text-slate-800">
                Verifikasi Identitas Akademik
              </h1>
              <p className="text-sm text-slate-500 mt-1.5 max-w-md leading-relaxed">
                Periksa dan sesuaikan nama lengkap beserta gelar, NIP/NIDN, instansi, dan fakultas/prodi Anda, lalu klik tombol di bawah untuk mengajukan verifikasi ke Admin.
              </p>
            </div>

            {error && (
              <div className="mb-5 flex items-center gap-2.5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Email Akun
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    disabled
                    value={initialData.email}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-500 cursor-not-allowed"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Nama Lengkap & Gelar Akademik
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Contoh: Dr. Budi Santoso, S.Kom., M.Kom."
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#76967D]/30 focus:border-[#76967D]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  NIP / NIDN
                </label>
                <input
                  type="text"
                  required
                  value={nip}
                  onChange={(e) => setNip(e.target.value)}
                  placeholder="Masukkan nomor NIP atau NIDN aktif"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#76967D]/30 focus:border-[#76967D]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Instansi / Universitas
                </label>
                <input
                  type="text"
                  required
                  value={institution}
                  onChange={(e) => setInstitution(e.target.value)}
                  placeholder="Contoh: Universitas Sumatera Utara"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#76967D]/30 focus:border-[#76967D]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Fakultas / Program Studi
                </label>
                <input
                  type="text"
                  required
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  placeholder="Contoh: Fasilkom-TI — S1 Teknologi Informasi"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#76967D]/30 focus:border-[#76967D]"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 px-4 rounded-xl bg-[#5F7A65] hover:bg-[#4E6653] text-white text-sm font-semibold shadow-sm transition disabled:opacity-60 flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  {loading ? "Mengirim Verifikasi..." : "Kirim Permohonan Verifikasi"}
                </button>
              </div>
            </form>
          </div>
        ) : (
          /* STEP 2: MUNCUL SETELAH DOSEN KLIK TOMBOL KIRIM VERIFIKASI */
          <div className="text-center">
            <div className="w-16 h-16 rounded-2xl bg-amber-50 border border-amber-200/70 text-amber-500 flex items-center justify-center mx-auto mb-5">
              <Clock className="w-8 h-8" />
            </div>

            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200/60 mb-3">
              <ShieldCheck className="w-3.5 h-3.5" /> Menunggu Verifikasi Admin
            </span>

            <h1 className="text-2xl font-bold text-slate-800">
              Akun Dosen Sedang Ditinjau
            </h1>
            <p className="text-sm text-slate-500 mt-2 leading-relaxed max-w-md mx-auto">
              Halo <span className="font-semibold text-slate-700">{fullName}</span>, data profil Anda telah dikirim. Demi menjaga kredibilitas lowongan riset akademik, Administrator kami sedang memverifikasi identitas dosen Anda terlebih dahulu.
            </p>

            <div className="mt-6 rounded-2xl bg-slate-50 border border-slate-200/70 p-4 text-left space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-slate-500">
                  <IdCard className="w-4 h-4 text-slate-400" /> NIP / NIDN:
                </span>
                <span className="font-semibold text-slate-800">{nip}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-slate-500">
                  <GraduationCap className="w-4 h-4 text-slate-400" /> Program Studi / Instansi:
                </span>
                <span className="font-semibold text-slate-800">
                  {department} • {institution}
                </span>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-slate-200/70">
                <span className="text-slate-500">Status Verifikasi:</span>
                <span className="font-semibold text-amber-600">Pending Approval</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setStep("form")}
              className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#5F7A65] hover:text-[#49614E] transition"
            >
              <Pencil className="w-3.5 h-3.5" /> Edit Data Profil
            </button>
          </div>
        )}
      </div>
    </div>
  )
}