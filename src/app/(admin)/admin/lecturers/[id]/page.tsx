import React from "react"
import Link from "next/link"
import { redirect, notFound } from "next/navigation"
import { revalidatePath } from "next/cache"
import { db } from "@/lib/db"
import { getCurrentUser } from "@/lib/auth"
import { VerifyLecturerButton, AdminToast } from "@/components/AdminFeedback"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Mail,
  Building2,
  IdCard,
  Calendar,
  Microscope,
  FileText,
} from "lucide-react"

export default async function AdminLecturerDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ action?: string }>
}) {
  const currentUser = await getCurrentUser()
  if (!currentUser || currentUser.role !== "ADMIN") {
    redirect("/login")
  }

  const { id } = await params
  const { action } = await searchParams

  const profile = await db.lecturerProfile.findUnique({
    where: { id },
    include: {
      user: {
        include: {
          postedProjects: {
            include: { applications: true },
            orderBy: { createdAt: "desc" },
          },
        },
      },
    },
  })

  if (!profile) {
    notFound()
  }

  async function toggleLecturerVerificationAction(formData: FormData) {
    "use server"
    const user = await getCurrentUser()
    if (!user || user.role !== "ADMIN") redirect("/login")

    const lecturerProfileId = formData.get("lecturerProfileId") as string
    const nextVerified = formData.get("nextVerified") === "true"
    if (!lecturerProfileId) return

    await db.lecturerProfile.update({
      where: { id: lecturerProfileId },
      data: { isVerified: nextVerified },
    })

    revalidatePath("/admin/dashboard")
    revalidatePath("/admin/lecturers")
    revalidatePath(`/admin/lecturers/${lecturerProfileId}`)
    revalidatePath("/lecturer/dashboard")
    revalidatePath("/lecturer/create-research")

    redirect(
      `/admin/lecturers/${lecturerProfileId}?action=${
        nextVerified ? "verified" : "unverified"
      }`
    )
  }

  const dept = profile.department || profile.user.department || "Belum dilengkapi"
  const inst = profile.institution || profile.user.institution

  return (
    <>
      <AdminToast action={action} />

      <div className="p-8 max-w-4xl mx-auto space-y-6 w-full">
        <Link
          href="/admin/lecturers"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-[#5F7A65] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Daftar Dosen
        </Link>

        {/* KARTU PROFIL LENGKAP DOSEN */}
        <Card className="border-slate-200/90 shadow-sm bg-white rounded-2xl overflow-hidden py-0 gap-0">
          <CardHeader className="bg-slate-50/70 border-b border-slate-100 p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-[#5F7A65] text-white font-bold text-lg flex items-center justify-center shrink-0">
                  {profile.user.fullName.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <CardTitle className="text-xl font-bold text-slate-900">
                      {profile.user.fullName}
                    </CardTitle>
                    {profile.isVerified ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Terverifikasi
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800">
                        <Clock className="w-3.5 h-3.5" /> Menunggu Verifikasi
                      </span>
                    )}
                  </div>
                  <CardDescription className="text-xs text-slate-500 mt-1">
                    Tinjau validitas NIP/NIDN dan afiliasi program studi sebelum menyetujui akun.
                  </CardDescription>
                </div>
              </div>

              <div className="shrink-0">
                <VerifyLecturerButton
                  lecturerProfileId={profile.id}
                  lecturerName={profile.user.fullName}
                  nip={profile.nip}
                  isCurrentlyVerified={profile.isVerified}
                  toggleVerifyAction={toggleLecturerVerificationAction}
                />
              </div>
            </div>
          </CardHeader>

          <CardContent className="p-6 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-[11px] font-semibold text-slate-400 flex items-center gap-1.5">
                  <IdCard className="w-3.5 h-3.5" /> Nomor Induk (NIP / NIDN)
                </span>
                <p className="text-sm font-bold text-slate-900">
                  {profile.nip || "Tidak dicantumkan"}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-[11px] font-semibold text-slate-400 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5" /> Email Akademik
                </span>
                <p className="text-sm font-bold text-slate-900">{profile.user.email}</p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-[11px] font-semibold text-slate-400 flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5" /> Program Studi &amp; Institusi
                </span>
                <p className="text-sm font-bold text-slate-900">
                  {dept} — {inst}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-[11px] font-semibold text-slate-400 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" /> Terdaftar Sejak
                </span>
                <p className="text-sm font-bold text-slate-900">
                  {new Date(profile.user.createdAt).toLocaleDateString("id-ID", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </p>
              </div>
            </div>

            <div className="space-y-1.5">
              <h4 className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-[#5F7A65]" /> Bio &amp; Fokus Kepakaran
              </h4>
              <p className="text-xs text-slate-600 bg-slate-50 p-4 rounded-xl border border-slate-100 leading-relaxed">
                {profile.user.bio ||
                  "Dosen belum mengisi deskripsi bio atau fokus penelitian di profilnya."}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* RIWAYAT PROYEK DOSEN */}
        <Card className="border-slate-200/90 shadow-sm bg-white rounded-2xl overflow-hidden py-0 gap-0">
          <CardHeader className="bg-slate-50/70 border-b border-slate-100 p-5">
            <CardTitle className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Microscope className="w-4 h-4 text-[#5F7A65]" /> Riwayat Proyek Penelitian ({profile.user.postedProjects.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="p-5">
            {profile.user.postedProjects.length === 0 ? (
              <p className="text-xs text-slate-400 italic py-4 text-center">
                Dosen ini belum mempublikasikan lowongan riset.
              </p>
            ) : (
              <div className="space-y-3">
                {profile.user.postedProjects.map((proj) => (
                  <Link
                    key={proj.id}
                    href={`/admin/projects/${proj.id}`}
                    className="p-3.5 rounded-xl border border-slate-200 hover:border-[#5F7A65] flex items-center justify-between gap-3 transition-all block"
                  >
                    <div>
                      <p className="text-xs font-bold text-slate-900">{proj.title}</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Status: {proj.status} • {proj.applications.length}/{proj.maxApplicants} Pelamar
                      </p>
                    </div>
                    <span className="text-[11px] font-semibold text-[#5F7A65]">
                      Inspeksi →
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  )
}