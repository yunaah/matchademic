import React from "react"
import Link from "next/link"
import { redirect } from "next/navigation"
import { revalidatePath } from "next/cache"
import { db } from "@/lib/db"
import { getCurrentUser } from "@/lib/auth"
import { recordRecentProjectView } from "@/lib/recent-views"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  Sparkles,
  BookOpen,
  Trophy,
  ArrowUpRight,
  CheckCircle2,
  Wand2,
  Lightbulb,
  UserCheck,
  FileWarning,
  Upload,
  Lock,
} from "lucide-react"

function calculateSkillMatchScore(
  studentSkills: string[],
  requirements: string[],
  gpa?: number | null
): { score: number; reason: string; matchedSkills: string[] } {
  if (requirements.length === 0) {
    return {
      score: 85,
      reason: "Profil akademik kamu memenuhi kualifikasi umum yang dibutuhkan proyek ini.",
      matchedSkills: [],
    }
  }

  const normalizedStudent = studentSkills.map((s) => s.toLowerCase())
  const matched = requirements.filter((req) =>
    normalizedStudent.some(
      (s) => s.includes(req.toLowerCase()) || req.toLowerCase().includes(s)
    )
  )

  const ratio = matched.length / requirements.length
  const gpaBonus = gpa && gpa >= 3.5 ? 8 : gpa && gpa >= 3.0 ? 4 : 0
  const rawScore = Math.min(98, Math.round(45 + ratio * 47 + gpaBonus))

  const reason =
    matched.length > 0
      ? `Profil CV kamu memiliki keahlian ${matched.join(", ")} (${matched.length}/${
          requirements.length
        } kriteria utama)${gpa ? ` didukung IPK ${gpa.toFixed(2)}` : ""}.`
      : `Latar belakang studi kamu berpotensi kuat untuk beradaptasi dengan kebutuhan proyek ini${
          gpa ? ` didukung rekam jejak akademik IPK ${gpa.toFixed(2)}` : ""
        }.`

  return { score: rawScore, reason, matchedSkills: matched }
}

export default async function AIMatcherPage() {
  const currentUser = await getCurrentUser()
  if (!currentUser || currentUser.role !== "STUDENT") {
    redirect("/login")
  }

  async function applyFromMatcherAction(formData: FormData) {
    "use server"

    const user = await getCurrentUser()
    if (!user) redirect("/login")

    if (!user.studentProfile?.resumeUrl) {
      redirect("/student/profile?reason=cv_required")
    }

    const projectId = formData.get("projectId") as string
    if (!projectId) return

    await recordRecentProjectView(projectId)

    const existingApp = await db.application.findFirst({
      where: {
        projectId,
        applicantId: user.id,
      },
    })
    if (existingApp) return

    const project = await db.project.findUnique({
      where: { id: projectId },
      include: {
        applications: {
          where: { status: "ACCEPTED" },
        },
      },
    })

    if (!project || project.authorId === user.id || project.status === "CLOSED") return
    if (project.applications.length >= project.maxApplicants) return

    const studentSkills = user.studentProfile?.parsedSkills || []
    const studentGpa = user.studentProfile?.gpa || null
    const { score, reason } = calculateSkillMatchScore(
      studentSkills,
      project.requirements,
      studentGpa
    )

    await db.application.create({
      data: {
        projectId,
        applicantId: user.id,
        status: "PENDING",
        matchScore: score,
        matchReason: reason,
      },
    })

    revalidatePath("/student/ai-matcher")
    revalidatePath(`/student/projects/${projectId}`)
    revalidatePath("/student/dashboard")
    revalidatePath("/student/research")
    revalidatePath("/student/competitions")
    revalidatePath("/student/applications")
  }

  const hasCv = Boolean(currentUser.studentProfile?.resumeUrl)
  const userSkills = currentUser.studentProfile?.parsedSkills || []
  const userGpa = currentUser.studentProfile?.gpa || null

  const allProjects = await db.project.findMany({
    where: {
      authorId: { not: currentUser.id },
    },
    include: {
      author: {
        select: {
          fullName: true,
          institution: true,
        },
      },
      applications: {
        select: {
          applicantId: true,
          status: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  })

  const matchedProjects = allProjects
    .map((project) => {
      const { score, reason, matchedSkills } = hasCv
        ? calculateSkillMatchScore(userSkills, project.requirements, userGpa)
        : {
            score: 0,
            reason: "Unggah dokumen CV PDF Anda terlebih dahulu untuk mengaktifkan analisis kecocokan berbasis AI.",
            matchedSkills: [],
          }

      const userApp = project.applications.find((a) => a.applicantId === currentUser.id)
      const acceptedCount = project.applications.filter((a) => a.status === "ACCEPTED").length
      const isFull = project.status === "CLOSED" || acceptedCount >= project.maxApplicants

      return {
        ...project,
        matchScore: score,
        matchReason: reason,
        matchedSkills,
        userApplicationStatus: userApp ? userApp.status : null,
        acceptedCount,
        isFull,
      }
    })
    .sort((a, b) => b.matchScore - a.matchScore)

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8 w-full">
      {/* HEADER HERO */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#2D3A2F] via-[#3E5041] to-[#5F7A65] p-8 text-white shadow-lg shadow-[#5F7A65]/10">
        <div className="relative z-10 max-w-2xl space-y-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/10 backdrop-blur-md text-[#E1EADF] border border-white/10">
            <Sparkles className="w-3.5 h-3.5 text-[#A3BEA8]" /> Smart Matchmaking Engine
          </span>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
            AI Match Matcher
          </h1>
          <p className="text-slate-200 text-xs md:text-sm leading-relaxed">
            Sistem mencocokkan profil CV dan skill kamu secara otomatis dengan seluruh lowongan riset dosen dan tim lomba yang tersedia.
          </p>
        </div>
      </div>

      {/* RINGKASAN PROFIL SKILL USER */}
      <Card className="border-slate-200/90 bg-white rounded-xl shadow-sm p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#7C9A82]/15 text-[#4D6452] font-bold flex items-center justify-center text-sm shrink-0">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-bold text-slate-900 text-sm">{currentUser.fullName}</h3>
                {userGpa && (
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                    IPK {userGpa.toFixed(2)}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500">
                {currentUser.department || "Jurusan belum diisi"} •{" "}
                {currentUser.institution || "Perguruan tinggi belum diisi"}
              </p>
            </div>
          </div>

          <Link href="/student/profile">
            <Button className="bg-[#5F7A65] hover:bg-[#4D6452] text-white text-xs font-medium rounded-lg gap-2 shadow-sm cursor-pointer">
              {hasCv ? (
                <>
                  <Wand2 className="w-3.5 h-3.5" /> Perbarui &amp; Analisis Ulang CV
                </>
              ) : (
                <>
                  <Upload className="w-3.5 h-3.5" /> Upload CV Sekarang
                </>
              )}
            </Button>
          </Link>
        </div>

        <div className="pt-3 border-t border-slate-100 space-y-2">
          <span className="text-xs font-semibold text-slate-500 block">
            Skill Dideteksi AI dari CV Kamu:
          </span>

          {!hasCv ? (
            <div className="flex items-center gap-2.5 p-3.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-xs">
              <FileWarning className="w-4 h-4 shrink-0 text-amber-600" />
              <span>
                <strong>Fitur Analisis AI Matcher Belum Aktif:</strong> Anda belum mengunggah dokumen CV (PDF). Unggah dan simpan CV di halaman{" "}
                <Link href="/student/profile" className="underline font-bold hover:text-amber-950">
                  Profil &amp; CV
                </Link>{" "}
                untuk membuka skor kecocokan dan melamar proyek.
              </span>
            </div>
          ) : userSkills.length === 0 ? (
            <p className="text-xs text-slate-400 italic">
              CV sudah terunggah, namun belum ada daftar skill terdeteksi. Silakan klik &ldquo;Perbarui &amp; Analisis Ulang CV&rdquo;.
            </p>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {userSkills.map((skill, idx) => (
                <span
                  key={idx}
                  className="text-xs font-medium bg-[#7C9A82]/10 text-[#4D6452] px-3 py-1 rounded-full border border-[#7C9A82]/20"
                >
                  ✓ {skill}
                </span>
              ))}
            </div>
          )}
        </div>
      </Card>

      {/* DAFTAR HASIL REKOMENDASI AI */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-[#5F7A65]" /> Rekomendasi Teratas Buat Kamu
            </h2>
            <p className="text-xs text-slate-500">
              {hasCv
                ? `Klik kartu untuk melihat detail lengkap, atau langsung lamar dalam 1-klik (${matchedProjects.length} lowongan tersedia).`
                : `Menampilkan ${matchedProjects.length} lowongan tersedia. Unggah CV untuk menghitung persentase kecocokan Anda.`}
            </p>
          </div>
        </div>

        {matchedProjects.length === 0 ? (
          <Card className="border-dashed border-2 border-slate-200 p-12 text-center bg-white rounded-2xl">
            <p className="text-xs text-slate-500">
              Belum ada lowongan riset atau tim lomba lain yang tersedia saat ini.
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {matchedProjects.map((project) => {
              const isResearch = project.category === "RESEARCH"
              return (
                <Card
                  key={project.id}
                  className="relative group border-slate-200/90 hover:border-[#5F7A65]/50 shadow-sm hover:shadow-md transition-all bg-white rounded-xl overflow-hidden flex flex-col justify-between cursor-pointer"
                >
                  <CardHeader className="space-y-3 pb-3">
                    <div className="flex justify-between items-center gap-2">
                      <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#7C9A82]/15 text-[#4D6452] flex items-center gap-1">
                        {isResearch ? <BookOpen className="w-3 h-3" /> : <Trophy className="w-3 h-3" />}
                        {isResearch ? "Riset Dosen" : "Tim Lomba"}
                      </span>

                      {/* MATCH SCORE BADGE (TERKUNCI JIKA BELUM UPLOAD CV) */}
                      {!hasCv ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border bg-slate-100 text-slate-500 border-slate-200">
                          <Lock className="w-3 h-3" /> CV Diperlukan
                        </span>
                      ) : (
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                            project.matchScore >= 75
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : "bg-amber-50 text-amber-700 border-amber-200"
                          }`}
                        >
                          <Sparkles className="w-3 h-3" /> {project.matchScore}% Match
                        </span>
                      )}
                    </div>

                    <CardTitle className="text-base font-bold text-slate-900 leading-snug group-hover:text-[#5F7A65] transition-colors">
                      <Link
                        href={`/student/projects/${project.id}`}
                        className="after:absolute after:inset-0 focus:outline-none"
                      >
                        {project.title}
                      </Link>
                    </CardTitle>

                    <CardDescription className="text-xs text-slate-500">
                      {isResearch ? "Dosen: " : "Ketua: "} {project.author.fullName} •{" "}
                      <span className="text-slate-400">
                        {project.author.institution || "Institusi tidak dicantumkan"}
                      </span>
                    </CardDescription>
                  </CardHeader>

                  <CardContent className="space-y-3 text-xs text-slate-600 pb-4">
                    <p className="line-clamp-2 leading-relaxed">{project.description}</p>

                    {/* ANALISIS KECOCOKAN AI */}
                    <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 space-y-1">
                      <span className="font-bold text-slate-700 text-[11px] flex items-center gap-1">
                        {hasCv ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#5F7A65]" />
                        ) : (
                          <Lock className="w-3.5 h-3.5 text-slate-400" />
                        )}
                        Analisis AI Matcher:
                      </span>
                      <p className="text-[11px] text-slate-500 leading-relaxed">
                        {project.matchReason}
                      </p>
                    </div>

                    <div className="space-y-1 pt-1">
                      <span className="text-[10px] font-semibold text-slate-400 uppercase">
                        Skill Dicari ({project.acceptedCount}/{project.maxApplicants} Kuota):
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {project.requirements.map((req, idx) => {
                          const isMatched = hasCv && project.matchedSkills.includes(req)
                          return (
                            <span
                              key={idx}
                              className={`text-[10px] px-2 py-0.5 rounded font-medium ${
                                isMatched
                                  ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                                  : "bg-slate-100 text-slate-700"
                              }`}
                            >
                              {isMatched ? `✓ ${req}` : req}
                            </span>
                          )
                        })}
                      </div>
                    </div>
                  </CardContent>

                  <div className="p-4 pt-0 relative z-10">
                    {project.userApplicationStatus ? (
                      <Link href="/student/applications" className="w-full block">
                        <Button
                          type="button"
                          variant="outline"
                          className="w-full text-xs font-semibold border-emerald-200 bg-emerald-50 text-emerald-700 rounded-lg cursor-pointer"
                        >
                          {project.userApplicationStatus === "ACCEPTED"
                            ? isResearch
                              ? "✓ Diterima di Riset Ini"
                              : "✓ Anggota Tim Terpilih"
                            : project.userApplicationStatus === "REJECTED"
                            ? "Lamaran Ditolak"
                            : isResearch
                            ? "⏳ Menunggu Review Dosen"
                            : "⏳ Menunggu Ketua Tim"}
                        </Button>
                      </Link>
                    ) : project.isFull ? (
                      <Button
                        type="button"
                        disabled
                        className="w-full bg-slate-200 text-slate-500 text-xs font-medium rounded-lg"
                      >
                        {isResearch ? "Kuota Terpenuhi" : "Tim Sudah Penuh"}
                      </Button>
                    ) : !hasCv ? (
                      <Link href="/student/profile?reason=cv_required" className="w-full block">
                        <Button
                          type="button"
                          variant="outline"
                          className="w-full border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-semibold rounded-lg gap-1.5 cursor-pointer"
                        >
                          📄 Upload CV untuk Aktifkan Matcher &amp; Melamar
                        </Button>
                      </Link>
                    ) : (
                      <form action={applyFromMatcherAction} className="w-full">
                        <input type="hidden" name="projectId" value={project.id} />
                        <Button
                          type="submit"
                          className="w-full bg-[#5F7A65] hover:bg-[#4D6452] text-white text-xs font-medium rounded-lg gap-1.5 shadow-sm shadow-[#5F7A65]/20 cursor-pointer"
                        >
                          {isResearch ? "Lamar Riset (1-Klik)" : "Gabung Tim (1-Klik)"}{" "}
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </Button>
                      </form>
                    )}
                  </div>
                </Card>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}