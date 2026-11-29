import React from "react"
import { redirect } from "next/navigation"
import { revalidatePath } from "next/cache"
import { db } from "@/lib/db"
import { getCurrentUser } from "@/lib/auth"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  UserCheck,
  CheckCircle2,
  Clock,
  Save,
  Building2,
  Mail,
  BookOpen,
  Users,
  IdCard,
} from "lucide-react"

export default async function LecturerProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>
}) {
  const currentUser = await getCurrentUser()
  if (!currentUser || currentUser.role !== "LECTURER") {
    redirect("/login")
  }

  const { saved } = await searchParams

  // Hitung ringkasan statistik riset milik dosen untuk ditampilkan di kartu profil
  const [totalProjects, totalAcceptedStudents] = await Promise.all([
    db.project.count({
      where: { authorId: currentUser.id, category: "RESEARCH" },
    }),
    db.application.count({
      where: {
        status: "ACCEPTED",
        project: { authorId: currentUser.id, category: "RESEARCH" },
      },
    }),
  ])

  async function updateLecturerProfileAction(formData: FormData) {
    "use server"

    const user = await getCurrentUser()
    if (!user || user.role !== "LECTURER") redirect("/login")

    const fullName = (formData.get("fullName") as string)?.trim()
    const department = (formData.get("department") as string)?.trim() || null
    const institution =
      (formData.get("institution") as string)?.trim() || null
    const nip = (formData.get("nip") as string)?.trim() || null
    const bio = (formData.get("bio") as string)?.trim() || null

    if (!fullName) return

    await db.user.update({
      where: { id: user.id },
      data: {
        fullName,
        department,
        institution,
        bio,
      },
    })

    await db.lecturerProfile.upsert({
      where: { userId: user.id },
      update: {
        nip,
        department,
        institution,
      },
      create: {
        userId: user.id,
        nip,
        department,
        institution,
        isVerified: false,
      },
    })

    revalidatePath("/lecturer/profile")
    revalidatePath("/lecturer/dashboard")
    revalidatePath("/student/research")
    redirect("/lecturer/profile?saved=1")
  }

  const isVerified = currentUser.lecturerProfile?.isVerified ?? false
  const initials =
    currentUser.fullName
      .split(" ")
      .filter((w) => !w.includes("."))
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase())
      .join("") || "DS"

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-6 w-full">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <UserCheck className="w-6 h-6 text-[#5F7A65]" /> Profil Dosen &amp; Akademik
          </h1>
          <p className="text-xs text-slate-500">
            Informasi ini tampil kepada mahasiswa pada setiap lowongan riset yang Anda publikasikan.
          </p>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border self-start ${
            isVerified
              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
              : "bg-amber-50 text-amber-800 border-amber-200"
          }`}
        >
          {isVerified ? (
            <>
              <CheckCircle2 className="w-3.5 h-3.5" /> Akun Terverifikasi
            </>
          ) : (
            <>
              <Clock className="w-3.5 h-3.5" /> Menunggu Verifikasi Admin
            </>
          )}
        </span>
      </div>

      {/* BANNER FEEDBACK SIMPAN */}
      {saved === "1" && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          Profil dosen berhasil diperbarui dan disinkronkan ke lowongan riset Anda!
        </div>
      )}

      {/* RINGKASAN IDENTITAS & STATISTIK AKADEMIK */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[#5F7A65] text-white flex items-center justify-center font-bold text-lg shadow-sm shadow-[#5F7A65]/20 shrink-0">
            {initials}
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">{currentUser.fullName}</h2>
            <p className="text-xs text-slate-500">
              {currentUser.department || "Program Studi Belum Diatur"} &bull; {currentUser.institution || "Institusi Belum Diatur"}
            </p>
            {currentUser.lecturerProfile?.nip && (
              <p className="text-[11px] text-slate-400 mt-0.5 flex items-center gap-1">
                <IdCard className="w-3 h-3" /> NIP/NIDN: {currentUser.lecturerProfile.nip}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3 self-stretch sm:self-auto">
          <div className="px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200/80 text-center flex-1 sm:flex-initial">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 flex items-center justify-center gap-1">
              <BookOpen className="w-3 h-3 text-[#5F7A65]" /> Topik Riset
            </p>
            <p className="text-base font-bold text-slate-900 mt-0.5">{totalProjects}</p>
          </div>
          <div className="px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200/80 text-center flex-1 sm:flex-initial">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 flex items-center justify-center gap-1">
              <Users className="w-3 h-3 text-[#5F7A65]" /> Asisten Aktif
            </p>
            <p className="text-base font-bold text-slate-900 mt-0.5">{totalAcceptedStudents}</p>
          </div>
        </div>
      </div>

      {/* FORM EDIT PROFIL */}
      <Card className="border-slate-200/90 shadow-sm bg-white rounded-2xl overflow-hidden">
        <CardHeader className="bg-slate-50/50 border-b border-slate-100">
          <CardTitle className="text-base font-bold text-slate-900">Identitas &amp; Bidang Riset</CardTitle>
          <CardDescription className="text-xs text-slate-500">
            Perbarui nama lengkap beserta gelar akademik, NIP/NIDN, program studi, serta deskripsi kepakaran Anda.
          </CardDescription>
        </CardHeader>

        <CardContent className="p-6">
          <form action={updateLecturerProfileAction} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="fullName" className="text-xs font-bold text-slate-700">
                  Nama Lengkap &amp; Gelar <span className="text-rose-500">*</span>
                </label>
                <Input
                  id="fullName"
                  name="fullName"
                  required
                  defaultValue={currentUser.fullName}
                  placeholder="Contoh: Dr. Rian Pratama, S.Kom., M.Kom."
                  className="text-xs border-slate-200 focus-visible:ring-[#5F7A65]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5 text-slate-400" /> Email Institusi
                </label>
                <Input
                  value={currentUser.email}
                  disabled
                  className="text-xs bg-slate-50 border-slate-200 text-slate-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="nip" className="text-xs font-bold text-slate-700">
                  NIP / NIDN
                </label>
                <Input
                  id="nip"
                  name="nip"
                  defaultValue={currentUser.lecturerProfile?.nip || ""}
                  placeholder="Contoh: 198805122015041002"
                  className="text-xs border-slate-200 focus-visible:ring-[#5F7A65]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="department" className="text-xs font-bold text-slate-700">
                  Program Studi / Departemen
                </label>
                <Input
                  id="department"
                  name="department"
                  defaultValue={currentUser.department || ""}
                  placeholder="Contoh: Teknologi Informasi"
                  className="text-xs border-slate-200 focus-visible:ring-[#5F7A65]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="institution" className="text-xs font-bold text-slate-700 flex items-center gap-1">
                  <Building2 className="w-3.5 h-3.5 text-slate-400" /> Institusi
                </label>
                <Input
                  id="institution"
                  name="institution"
                  defaultValue={currentUser.institution || ""}
                  placeholder="Contoh: Universitas Sumatera Utara"
                  className="text-xs border-slate-200 focus-visible:ring-[#5F7A65]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="bio" className="text-xs font-bold text-slate-700">
                Bidang Minat Riset &amp; Bio Singkat
              </label>
              <textarea
                id="bio"
                name="bio"
                rows={4}
                defaultValue={currentUser.bio || ""}
                placeholder="Tuliskan fokus riset, laboratorium, atau topik publikasi yang sedang Anda tekuni agar mahasiswa lebih mengenal latar belakang penelitian Anda..."
                className="w-full p-3 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5F7A65] leading-relaxed text-slate-800"
              />
            </div>

            <div className="pt-4 border-t border-slate-100 flex justify-end">
              <Button
                type="submit"
                className="bg-[#5F7A65] hover:bg-[#4D6452] text-white text-xs font-medium gap-1.5 shadow-sm shadow-[#5F7A65]/20 rounded-lg cursor-pointer"
              >
                <Save className="w-4 h-4" /> Simpan Profil
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}