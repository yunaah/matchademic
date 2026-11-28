import React from "react"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import path from "node:path"
import { db } from "@/lib/db"
import { getCurrentUser } from "@/lib/auth"
import { uploadResumePdf } from "@/lib/supabase-storage"
import { StudentProfileForm } from "@/components/StudentProfileForm"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  User,
  FileText,
  Sparkles,
  GraduationCap,
  CheckCircle2,
  AlertCircle,
} from "lucide-react"

function normalizeSkillKey(skill: string): string {
  return skill
    .toLowerCase()
    .trim()
    .replace(/[\.\-\_\s]+/g, "")
}

function deduplicateSkills(skills: string[]): string[] {
  const seen = new Set<string>()
  const unique: string[] = []

  for (const raw of skills) {
    const cleaned = raw.trim().replace(/\s+/g, " ")
    if (!cleaned) continue
    const key = normalizeSkillKey(cleaned)
    if (!seen.has(key)) {
      seen.add(key)
      unique.push(cleaned)
    }
  }

  return unique
}

export default async function StudentProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ reason?: string }>
}) {
  const student = await getCurrentUser()

  if (!student || student.role !== "STUDENT") {
    redirect("/login")
  }

  const resolvedParams = await searchParams
  const showCvAlert = resolvedParams?.reason === "cv_required"

  async function updateProfileAction(formData: FormData) {
    "use server"

    const userId = formData.get("userId") as string
    const fullName = (formData.get("fullName") as string)?.trim()
    const email = (formData.get("email") as string)?.trim()
    const department = (formData.get("department") as string)?.trim()
    const institution = (formData.get("institution") as string)?.trim()
    const bio = (formData.get("bio") as string)?.trim() || ""
    const nim = (formData.get("nim") as string)?.trim() || ""
    const rawGpa = (formData.get("gpa") as string)?.replace(",", ".")
    const gpa = rawGpa ? parseFloat(rawGpa) : 0
    const skillsJson = (formData.get("skillsJson") as string) || "[]"
    const removeExistingCv = formData.get("removeExistingCv") === "true"
    const approvedSummary = (formData.get("approvedSummary") as string) || ""
    const approvedRawText = (formData.get("approvedRawText") as string) || ""
    const uploadedResumeUrl = (formData.get("resumeUrl") as string)?.trim() || ""
    const cvFile = formData.get("cvFile")

    if (!userId || !fullName || !email) return

    const existingProfile = await db.studentProfile.findUnique({
      where: { userId },
    })

    let parsedRawSkills: string[] = []
    try {
      parsedRawSkills = JSON.parse(skillsJson)
    } catch {
      parsedRawSkills = existingProfile?.parsedSkills || []
    }

    const finalSkills = deduplicateSkills(parsedRawSkills)

    let resumeUrl = removeExistingCv
      ? null
      : uploadedResumeUrl || existingProfile?.resumeUrl || null
    const parsedSummary = removeExistingCv
      ? null
      : approvedSummary || existingProfile?.parsedSummary || null
    const rawCvText = removeExistingCv
      ? null
      : approvedRawText || existingProfile?.rawCvText || null

    if (
      !removeExistingCv &&
      !uploadedResumeUrl.startsWith("http") &&
      cvFile instanceof File &&
      cvFile.size > 0 &&
      cvFile.name !== "undefined"
    ) {
      const arrayBuffer = await cvFile.arrayBuffer()
      const buffer = Buffer.from(arrayBuffer)
      const cleanOriginalName = path.basename(cvFile.name).replace(/\s+/g, "_")
      const safeFileName = `${userId}_${Date.now()}_${cleanOriginalName}`

      resumeUrl = await uploadResumePdf(buffer, safeFileName)
    }

    await db.user.update({
      where: { id: userId },
      data: { fullName, department, institution, bio },
    })

    await db.studentProfile.upsert({
      where: { userId },
      update: {
        nim,
        gpa,
        parsedSkills: finalSkills,
        rawCvText,
        resumeUrl,
        parsedSummary,
      },
      create: {
        userId,
        nim,
        gpa,
        parsedSkills: finalSkills,
        rawCvText,
        resumeUrl,
        parsedSummary,
      },
    })

    revalidatePath("/student", "layout")
    revalidatePath("/student/profile")
    revalidatePath("/student/dashboard")
    revalidatePath("/student/research")
    revalidatePath("/student/competitions")
    revalidatePath("/student/ai-matcher")
  }

  const profile = student.studentProfile
  const cleanInitialSkills = deduplicateSkills(profile?.parsedSkills || [])

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8 w-full">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
          <User className="w-6 h-6 text-[#5F7A65]" /> Profil Akademik &amp; CV
        </h1>
        <p className="text-xs text-slate-500">
          Kelola data akademik, dokumen CV, dan daftar keahlian Anda.
        </p>
      </div>

      {showCvAlert && !profile?.resumeUrl && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-xs flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
          <div>
            <p className="font-bold">Dokumen CV (PDF) Diperlukan Sebelum Melamar</p>
            <p className="text-amber-800 mt-0.5">
              Unggah file CV PDF Anda lalu klik <strong>Simpan Perubahan Profil</strong> agar dapat melamar proyek riset dosen maupun tim lomba.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* KOLOM KIRI: RINGKASAN PROFIL */}
        <div className="space-y-6">
          <Card className="border-slate-200/90 shadow-sm bg-white rounded-xl overflow-hidden">
            <div className="h-20 bg-gradient-to-r from-[#5F7A65] to-[#7C9A82]" />
            <CardContent className="p-6 pt-0 relative">
              <div className="w-16 h-16 rounded-2xl bg-white p-1 shadow-md -mt-8 mb-3">
                <div className="w-full h-full rounded-xl bg-[#5F7A65] text-white flex items-center justify-center font-bold text-xl">
                  {student.fullName.substring(0, 2).toUpperCase()}
                </div>
              </div>

              <h2 className="text-lg font-bold text-slate-900">{student.fullName}</h2>
              <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5">
                <GraduationCap className="w-3.5 h-3.5 text-[#5F7A65]" />
                {student.department || "Teknologi Informasi"} • {student.institution}
              </p>

              <div className="grid grid-cols-2 gap-3 mt-5 pt-5 border-t border-slate-100">
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-100">
                  <p className="text-[10px] font-semibold text-slate-400 uppercase">NIM</p>
                  <p className="text-sm font-bold text-slate-800 mt-0.5">{profile?.nim || "-"}</p>
                </div>
                <div className="p-3 rounded-lg bg-emerald-50/60 border border-emerald-100">
                  <p className="text-[10px] font-semibold text-emerald-700 uppercase">IPK Kumulatif</p>
                  <p className="text-sm font-bold text-emerald-800 mt-0.5">
                    {profile?.gpa ? profile.gpa.toFixed(2) : "-"} / 4.00
                  </p>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 space-y-2">
                <p className="text-[11px] font-bold text-slate-700 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-[#5F7A65]" /> Status Dokumen CV
                </p>
                {profile?.resumeUrl ? (
                  <div className="flex items-center justify-between p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
                    <span className="flex items-center gap-1.5 font-medium truncate">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      {profile.resumeUrl.split("/").pop()?.replace(/^[0-9a-f-]+_\d+_/, "")}
                    </span>
                    <span className="text-[10px] font-semibold px-2 py-0.5 bg-white rounded border border-emerald-200 shrink-0">
                      PDF
                    </span>
                  </div>
                ) : (
                  <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-[11px] text-amber-800">
                    Belum ada file CV PDF yang diunggah.
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* KARTU KEAHLIAN TERDAFTAR */}
          <Card className="border-slate-200/90 shadow-sm bg-white rounded-xl">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-[#5F7A65]" /> Keahlian Terdaftar
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-1.5">
                {cleanInitialSkills.length > 0 ? (
                  cleanInitialSkills.map((skill, idx) => (
                    <span
                      key={idx}
                      className="text-[11px] font-medium px-2.5 py-1 rounded-md bg-[#7C9A82]/15 text-[#4D6452] border border-[#7C9A82]/20"
                    >
                      {skill}
                    </span>
                  ))
                ) : (
                  <p className="text-xs text-slate-400 italic">Belum ada skill terdaftar.</p>
                )}
              </div>

              {profile?.parsedSummary && (
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-100 text-[11px] text-slate-600 leading-relaxed">
                  {profile.parsedSummary}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* KOLOM KANAN: FORM EDIT */}
        <div className="lg:col-span-2">
          <Card className="border-slate-200/90 shadow-sm bg-white rounded-xl overflow-hidden">
            <CardHeader className="bg-slate-50/50 border-b border-slate-100">
              <CardTitle className="text-base font-bold text-slate-900">Perbarui Informasi &amp; CV</CardTitle>
              <CardDescription className="text-xs text-slate-500">
                Ubah data diri, ekstrak CV dengan AI, dan setujui daftar keahlian Anda.
              </CardDescription>
            </CardHeader>

            <CardContent className="p-6">
              <StudentProfileForm
                key={`${student.id}-${cleanInitialSkills.join(",")}-${profile?.resumeUrl}`}
                student={{
                  id: student.id,
                  fullName: student.fullName,
                  email: student.email,
                  institution: student.institution,
                  department: student.department,
                  bio: student.bio,
                }}
                profile={
                  profile
                    ? {
                        nim: profile.nim,
                        gpa: profile.gpa,
                        parsedSkills: cleanInitialSkills,
                        resumeUrl: profile.resumeUrl,
                        parsedSummary: profile.parsedSummary,
                        rawCvText: profile.rawCvText,
                      }
                    : null
                }
                action={updateProfileAction}
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}