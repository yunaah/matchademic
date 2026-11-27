import React from "react"
import Link from "next/link"
import { redirect } from "next/navigation"
import { db } from "@/lib/db"
import { getCurrentUser } from "@/lib/auth"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  ShieldCheck,
  FolderKanban,
  FileCheck2,
  Clock,
  ArrowRight,
  Microscope,
  Trophy,
  CheckCircle2,
  FileText,
  Sparkles,
  GraduationCap,
} from "lucide-react"

export default async function AdminDashboardPage() {
  const currentUser = await getCurrentUser()
  if (!currentUser || currentUser.role !== "ADMIN") {
    redirect("/login")
  }

  const [
    totalStudents,
    totalLecturers,
    verifiedLecturers,
    totalProjects,
    researchProjects,
    competitionProjects,
    totalApplications,
    acceptedApplications,
    studentsWithCv,
    recentPendingLecturers,
    recentProjects,
  ] = await Promise.all([
    db.user.count({ where: { role: "STUDENT" } }),
    db.user.count({ where: { role: "LECTURER" } }),
    db.lecturerProfile.count({ where: { isVerified: true } }),
    db.project.count(),
    db.project.count({ where: { category: "RESEARCH" } }),
    db.project.count({ where: { category: "COMPETITION" } }),
    db.application.count(),
    db.application.count({ where: { status: "ACCEPTED" } }),
    db.studentProfile.count({ where: { resumeUrl: { not: null } } }),
    db.lecturerProfile.findMany({
      where: { isVerified: false },
      include: { user: true },
      orderBy: { createdAt: "desc" },
      take: 4,
    }),
    db.project.findMany({
      include: { author: true, applications: true },
      orderBy: { createdAt: "desc" },
      take: 4,
    }),
  ])

  const unverifiedCount = Math.max(0, totalLecturers - verifiedLecturers)
  const matchRate =
    totalApplications > 0
      ? Math.round((acceptedApplications / totalApplications) * 100)
      : 0
  const cvReadinessRate =
    totalStudents > 0 ? Math.round((studentsWithCv / totalStudents) * 100) : 0

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8 w-full">
      {/* HERO BANNER SELARA DENGAN PORTAL DOSEN */}
      <div className="rounded-2xl bg-[#5F7A65] text-white p-7 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-3 py-1 rounded-full bg-white/15 text-white/95">
            <ShieldCheck className="w-3.5 h-3.5" /> Verified Administrator Portal
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Selamat Datang, {currentUser.fullName}
          </h1>
          <p className="text-xs sm:text-sm text-white/85 leading-relaxed">
            Pantau statistik kolaborasi kampus, tinjau kredensial dosen pembimbing sebelum verifikasi, dan awasi kualitas proyek riset maupun tim kompetisi.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5 shrink-0">
          <Link href="/admin/lecturers">
            <Button className="bg-white text-[#4D6452] hover:bg-slate-100 text-xs font-semibold rounded-xl gap-1.5 shadow-sm cursor-pointer">
              Tinjau Dosen ({unverifiedCount}) <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </Link>
        </div>
      </div>

      {/* 4 KPI UTAMA */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-slate-200/90 shadow-sm bg-white rounded-xl">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] font-medium text-slate-500">Menunggu Verifikasi</p>
              <p className="text-2xl font-bold text-slate-900">{unverifiedCount}</p>
              <p className="text-[10px] text-slate-400">
                {verifiedLecturers}/{totalLecturers} dosen terverifikasi
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200/90 shadow-sm bg-white rounded-xl">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-[#7C9A82]/15 text-[#5F7A65] flex items-center justify-center shrink-0">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] font-medium text-slate-500">Total Mahasiswa</p>
              <p className="text-2xl font-bold text-slate-900">{totalStudents}</p>
              <p className="text-[10px] text-slate-400">
                {studentsWithCv} sudah unggah CV PDF
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200/90 shadow-sm bg-white rounded-xl">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
              <FolderKanban className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] font-medium text-slate-500">Total Proyek</p>
              <p className="text-2xl font-bold text-slate-900">{totalProjects}</p>
              <p className="text-[10px] text-slate-400">
                {researchProjects} Riset • {competitionProjects} Lomba
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200/90 shadow-sm bg-white rounded-xl">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <FileCheck2 className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] font-medium text-slate-500">Total Lamaran</p>
              <p className="text-2xl font-bold text-slate-900">{totalApplications}</p>
              <p className="text-[10px] text-slate-400">
                {acceptedApplications} kolaborasi diterima
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* ANALITIK KESEHATAN PLATFORM */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-slate-200/90 shadow-sm bg-white rounded-2xl">
          <CardContent className="p-5 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-[#5F7A65]" /> Rasio Penerimaan Tim
              </span>
              <span className="text-sm font-bold text-[#5F7A65]">{matchRate}%</span>
            </div>
            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#5F7A65] rounded-full"
                style={{ width: `${matchRate}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-500">
              {acceptedApplications} dari {totalApplications} lamaran telah resmi diterima sebagai anggota riset/lomba.
            </p>
          </CardContent>
        </Card>

        <Card className="border-slate-200/90 shadow-sm bg-white rounded-2xl">
          <CardContent className="p-5 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-sky-600" /> Kesiapan CV Mahasiswa
              </span>
              <span className="text-sm font-bold text-sky-600">{cvReadinessRate}%</span>
            </div>
            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-sky-500 rounded-full"
                style={{ width: `${cvReadinessRate}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-500">
              {studentsWithCv} dari {totalStudents} mahasiswa telah mengunggah PDF CV untuk analisis AI Matcher.
            </p>
          </CardContent>
        </Card>

        <Card className="border-slate-200/90 shadow-sm bg-white rounded-2xl">
          <CardContent className="p-5 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Dosen Terverifikasi
              </span>
              <span className="text-sm font-bold text-emerald-600">
                {totalLecturers > 0
                  ? Math.round((verifiedLecturers / totalLecturers) * 100)
                  : 0}
                %
              </span>
            </div>
            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-500 rounded-full"
                style={{
                  width: `${
                    totalLecturers > 0
                      ? Math.round((verifiedLecturers / totalLecturers) * 100)
                      : 0
                  }%`,
                }}
              />
            </div>
            <p className="text-[11px] text-slate-500">
              {verifiedLecturers} dosen aktif membuka riset dan {unverifiedCount} menunggu peninjauan admin.
            </p>
          </CardContent>
        </Card>
      </div>

      {/* RINGKASAN DUA KOLOM: ANTREAN VERIFIKASI & PROYEK TERBARU */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* ANTREAN VERIFIKASI DOSEN */}
        <Card className="border-slate-200/90 shadow-sm bg-white rounded-2xl overflow-hidden py-0 gap-0">
          <CardHeader className="bg-slate-50/70 border-b border-slate-100 p-5 flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-sm font-bold text-slate-900">
                Antrean Verifikasi Dosen
              </CardTitle>
              <CardDescription className="text-[11px] text-slate-500">
                Klik tinjau untuk melihat kredensial lengkap dosen.
              </CardDescription>
            </div>
            <Link href="/admin/lecturers">
              <Button variant="ghost" size="sm" className="text-xs text-[#5F7A65] gap-1 cursor-pointer">
                Semua Dosen <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
          </CardHeader>

          <CardContent className="p-5">
            {recentPendingLecturers.length === 0 ? (
              <p className="text-xs text-slate-400 italic py-6 text-center">
                Semua akun dosen sudah diverifikasi.
              </p>
            ) : (
              <div className="space-y-3">
                {recentPendingLecturers.map((lec) => (
                  <Link
                    key={lec.id}
                    href={`/admin/lecturers/${lec.id}`}
                    className="p-3.5 rounded-xl border border-amber-200/80 bg-amber-50/25 hover:border-[#5F7A65] transition-all flex items-center justify-between gap-3 block"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900 truncate">
                        {lec.user.fullName}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">
                        NIP: {lec.nip || "-"} • {lec.department || lec.user.department || "Fakultas"}
                      </p>
                    </div>
                    <span className="text-[11px] font-semibold text-[#5F7A65] shrink-0 flex items-center gap-1">
                      Tinjau <ArrowRight className="w-3 h-3" />
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* PROYEK TERBARU */}
        <Card className="border-slate-200/90 shadow-sm bg-white rounded-2xl overflow-hidden py-0 gap-0">
          <CardHeader className="bg-slate-50/70 border-b border-slate-100 p-5 flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-sm font-bold text-slate-900">
                Proyek Terbaru di Platform
              </CardTitle>
              <CardDescription className="text-[11px] text-slate-500">
                Klik proyek untuk melihat rincian deskripsi dan pelamar.
              </CardDescription>
            </div>
            <Link href="/admin/projects">
              <Button variant="ghost" size="sm" className="text-xs text-[#5F7A65] gap-1 cursor-pointer">
                Moderasi <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
          </CardHeader>

          <CardContent className="p-5">
            {recentProjects.length === 0 ? (
              <p className="text-xs text-slate-400 italic py-6 text-center">
                Belum ada proyek dipublikasikan.
              </p>
            ) : (
              <div className="space-y-3">
                {recentProjects.map((proj) => (
                  <Link
                    key={proj.id}
                    href={`/admin/projects/${proj.id}`}
                    className="p-3.5 rounded-xl border border-slate-200 hover:border-[#5F7A65] transition-all flex items-center justify-between gap-3 block"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 mb-0.5">
                        {proj.category === "RESEARCH" ? (
                          <Microscope className="w-3 h-3 text-[#5F7A65] shrink-0" />
                        ) : (
                          <Trophy className="w-3 h-3 text-amber-600 shrink-0" />
                        )}
                        <p className="text-xs font-bold text-slate-900 truncate">
                          {proj.title}
                        </p>
                      </div>
                      <p className="text-[11px] text-slate-500 truncate">
                        {proj.author.fullName} • {proj.applications.length}/{proj.maxApplicants} Pelamar
                      </p>
                    </div>
                    <span className="text-[11px] font-semibold text-slate-500 shrink-0 flex items-center gap-1">
                      Inspeksi <ArrowRight className="w-3 h-3" />
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}