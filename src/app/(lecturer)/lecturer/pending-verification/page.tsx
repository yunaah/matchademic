import React from "react"
import Link from "next/link"
import { redirect } from "next/navigation"
import { getCurrentUser } from "@/lib/auth"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Clock, ShieldAlert, LogOut, CheckCircle2, Building2, IdCard } from "lucide-react"

export default async function LecturerPendingVerificationPage() {
  const user = await getCurrentUser()
  if (!user || user.role !== "LECTURER") {
    redirect("/login")
  }

  // Jika sudah diverifikasi Admin, langsung arahkan ke dashboard
  if (user.lecturerProfile?.isVerified) {
    redirect("/lecturer/dashboard")
  }

  return (
    <div className="min-h-[85vh] flex items-center justify-center p-6">
      <Card className="max-w-lg w-full border-slate-200/90 shadow-md bg-white rounded-2xl overflow-hidden">
        <CardContent className="p-8 text-center space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center mx-auto">
            <Clock className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200">
              <ShieldAlert className="w-3.5 h-3.5" /> Menunggu Verifikasi Admin
            </span>
            <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">
              Akun Dosen Sedang Ditinjau
            </h1>
            <p className="text-xs text-slate-500 leading-relaxed">
              Halo <strong className="text-slate-800">{user.fullName}</strong>, demi menjaga kredibilitas lowongan riset akademik, Administrator kami sedang memverifikasi identitas dosen Anda terlebih dahulu.
            </p>
          </div>

          {/* RINGKASAN DATA PENGAJUAN */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 text-left space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-500 flex items-center gap-1.5">
                <IdCard className="w-3.5 h-3.5 text-[#5F7A65]" /> NIP / NIDN:
              </span>
              <span className="font-semibold text-slate-800">
                {user.lecturerProfile?.nip || "Belum diisi"}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-[#5F7A65]" /> Program Studi / Instansi:
              </span>
              <span className="font-semibold text-slate-800 text-right">
                {user.department || "-"} • {user.institution}
              </span>
            </div>
            <div className="flex items-center justify-between pt-1 border-t border-slate-200/70">
              <span className="text-slate-500">Status Verifikasi:</span>
              <span className="font-bold text-amber-700">Pending Approval</span>
            </div>
          </div>

        </CardContent>
      </Card>
    </div>
  )
}