import React from "react"
import Link from "next/link"
import { notFound, redirect } from "next/navigation"
import { revalidatePath } from "next/cache"
import { db } from "@/lib/db"
import { getCurrentUser } from "@/lib/auth"
import { recordRecentProjectView } from "@/lib/recent-views"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  ArrowLeft,
  BookOpen,
  Trophy,
  Sparkles,
  CheckCircle2,
  Users,
  GraduationCap,
  Building2,
  Tag,
  Send,
  FileWarning,
  ShieldCheck,
  Clock,
  XCircle,
  FileText,
  UserCheck,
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

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const currentUser = await getCurrentUser()
  if (!currentUser || currentUser.role !== "STUDENT") {
    redirect("/login")
  }

  const { id } = await params

  const project = await db.project.findUnique({
    where: { id },
    include: {
      author: {
        select: {
          id: true,
          fullName: true,
          email: true,
          role: true,
          institution: true,
          department: true,
          bio: true,
        },
      },
      applications: {
        include: {
          applicant: {
            select: {
              id: true,
              fullName: true,
              department: true,
              institution: true,
              studentProfile: {
                select: {
                  nim: true,
                  gpa: true,
                  parsedSkills: true,
                },
              },
            },
          },
        },
        orderBy: { createdAt: "asc" },
      },
    },
  })

  if (!project) {
    notFound()
  }

  async function applyWithCoverNoteAction(formData: FormData) {
    "use server"

    const user = await getCurrentUser()
    if (!user) redirect("/login")

    if (!user.studentProfile?.resumeUrl) {
      redirect("/student/profile?reason=cv_required")
    }

    const projectId = formData.get("projectId") as string
    const coverNote = (formData.get("coverNote") as string)?.trim() || null
    if (!projectId) return

    await recordRecentProjectView(projectId)

    const existingApp = await db.application.findFirst({
      where: {
        projectId,
        applicantId: user.id,
      },
    })
    if (existingApp) return

    const targetProject = await db.project.findUnique({
      where: { id: projectId },
      include: {
        applications: {
          where: { status: "ACCEPTED" },
        },
      },
    })

    if (!targetProject || targetProject.authorId === user.id || targetProject.status === "CLOSED") {
      return
    }
    if (targetProject.applications.length >= targetProject.maxApplicants) {
      return
    }

    const studentSkills = user.studentProfile?.parsedSkills || []
    const studentGpa = user.studentProfile?.gpa || null
    const { score, reason } = calculateSkillMatchScore(
      studentSkills,
      targetProject.requirements,
      studentGpa
    )

    await db.application.create({
      data: {
        projectId,
        applicantId: user.id,
        status: "PENDING",
        coverNote,
        matchScore: score,
        matchReason: reason,
      },
    })

    revalidatePath(`/student/projects/${projectId}`)
    revalidatePath("/student/dashboard")
    revalidatePath("/student/research")
    revalidatePath("/student/competitions")
    revalidatePath("/student/ai-matcher")
    revalidatePath("/student/applications")
  }

  const isResearch = project.category === "RESEARCH"
  const isOwner = project.authorId === currentUser.id
  const hasCv = Boolean(currentUser.studentProfile?.resumeUrl)
  const userSkills = currentUser.studentProfile?.parsedSkills || []
  const userGpa = currentUser.studentProfile?.gpa || null

  const { score, reason, matchedSkills } = calculateSkillMatchScore(
    userSkills,
    project.requirements,
    userGpa
  )

  const acceptedMembers = project.applications.filter((a) => a.status === "ACCEPTED")
  const pendingCount = project.applications.filter((a) => a.status === "PENDING").length
  const userApplication = project.applications.find((a) => a.applicantId === currentUser.id)
  const isFull =
    project.status === "CLOSED" || acceptedMembers.length >= project.maxApplicants

  const backHref = isResearch ? "/student/research" : "/student/competitions"
  const backLabel = isResearch ? "Kembali ke Daftar Riset" : "Kembali ke Daftar Lomba"

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8 w-full">
      {/* HERO HEADER SENADA DENGAN DASHBOARD & AI MATCHER */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#2D3A2F] via-[#3E5041] to-[#5F7A65] p-8 text-white shadow-lg shadow-[#5F7A65]/10">
        <div className="relative z-10 space-y-5">
          {/* BARIS ATAS: TOMBOL KEMBALI & SKOR MATCH */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href={backHref}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#E1EADF]/90 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> {backLabel}
            </Link>

            {!isOwner && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-white/15 backdrop-blur-md text-white border border-white/20">
                <Sparkles className="w-3.5 h-3.5 text-[#A3BEA8]" /> {score}% AI Match
              </span>
            )}
          </div>

          {/* BADGE KATEGORI & STATUS */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/10 backdrop-blur-md text-[#E1EADF] border border-white/10">
              {isResearch ? <BookOpen className="w-3.5 h-3.5" /> : <Trophy className="w-3.5 h-3.5" />}
              {isResearch ? "Riset Dosen" : "Tim Lomba"}
            </span>

            {project.openForBeginners && (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-400/15 text-emerald-100 border border-emerald-300/20">
                🌱 Pemula Friendly
              </span>
            )}

            <span
              className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${
                isFull
                  ? "bg-white/10 text-slate-200 border-white/15"
                  : "bg-[#A3BEA8]/20 text-[#E1EADF] border-[#A3BEA8]/30"
              }`}
            >
              {isFull ? "Rekrutmen Ditutup" : "Rekrutmen Aktif"}
            </span>
          </div>

          {/* JUDUL PROYEK */}
          <div className="space-y-2 max-w-4xl">
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight leading-snug">
              {project.title}
            </h1>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-slate-200 pt-1">
              <span className="inline-flex items-center gap-1.5 font-medium text-white">
                <GraduationCap className="w-4 h-4 text-[#A3BEA8]" />
                {isResearch ? "Dosen Pembimbing: " : "Ketua Tim: "}
                {project.author.fullName}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-[#A3BEA8]" />
                {project.author.department || "Program Studi Belum Diatur"} • {project.author.institution || "Institusi Belum Diatur"}
              </span>
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#E1EADF]">
                <Users className="w-3.5 h-3.5 text-[#A3BEA8]" />
                Kuota: {acceptedMembers.length}/{project.maxApplicants} Terisi ({pendingCount} menunggu review)
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* GRID UTAMA 2 KOLOM */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* KOLOM KIRI (2/3): INFORMASI DETAIL */}
        <div className="lg:col-span-2 space-y-6">
          {/* DESKRIPSI & KUALIFIKASI */}
          <Card className="border-slate-200/90 bg-white rounded-xl shadow-sm p-6 space-y-5">
            <div className="space-y-1">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#5F7A65]" /> Deskripsi Lengkap &amp; Ruang Lingkup
              </h2>
              <p className="text-xs text-slate-500">
                Detail objektif, cakupan pengerjaan, dan kompetensi yang diharapkan.
              </p>
            </div>

            <p className="text-xs md:text-sm text-slate-700 leading-relaxed whitespace-pre-line">
              {project.description}
            </p>

            {project.tags.length > 0 && (
              <div className="pt-4 border-t border-slate-100 space-y-2">
                <span className="text-[11px] font-semibold text-slate-400 uppercase flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-[#5F7A65]" /> Topik &amp; Kategori
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {project.tags.map((tag, idx) => (
                    <span
                      key={idx}
                      className="text-xs font-medium px-3 py-1 rounded-full bg-slate-100 text-slate-700"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-4 border-t border-slate-100 space-y-2.5">
              <span className="text-[11px] font-semibold text-slate-400 uppercase block">
                Skill &amp; Kualifikasi Dicari ({project.requirements.length})
              </span>
              <div className="flex flex-wrap gap-1.5">
                {project.requirements.map((req, idx) => {
                  const isMatched = matchedSkills.includes(req)
                  return (
                    <span
                      key={idx}
                      className={`text-xs font-medium px-3 py-1 rounded-full border ${
                        isMatched
                          ? "bg-[#7C9A82]/15 text-[#4D6452] border-[#7C9A82]/30"
                          : "bg-slate-100 text-slate-700 border-transparent"
                      }`}
                    >
                      {isMatched ? `✓ ${req}` : req}
                    </span>
                  )
                })}
              </div>
            </div>
          </Card>

          {/* PROFIL PENANGGUNG JAWAB */}
          <Card className="border-slate-200/90 bg-white rounded-xl shadow-sm p-6 space-y-4">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-[#5F7A65]" />
              Tentang {isResearch ? "Dosen Pembimbing" : "Ketua Tim"}
            </h2>

            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-full bg-[#7C9A82]/15 text-[#4D6452] font-bold flex items-center justify-center text-sm shrink-0">
                {project.author.fullName.charAt(0).toUpperCase()}
              </div>
              <div className="space-y-1">
                <p className="text-sm font-bold text-slate-900">{project.author.fullName}</p>
                <p className="text-xs text-slate-500">
                  {project.author.department || "Program Studi Belum Diatur"}
                  {project.author.institution ? ` • ${project.author.institution}` : ""}
                </p>
                {project.author.bio && (
                  <p className="text-xs text-slate-600 leading-relaxed pt-2">
                    {project.author.bio}
                  </p>
                )}
              </div>
            </div>
          </Card>

          {/* ANGGOTA TERPILIH */}
          <Card className="border-slate-200/90 bg-white rounded-xl shadow-sm p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Users className="w-4 h-4 text-[#5F7A65]" /> Anggota Terpilih
              </h2>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#7C9A82]/10 text-[#4D6452]">
                {acceptedMembers.length}/{project.maxApplicants} Terisi
              </span>
            </div>

            {acceptedMembers.length === 0 ? (
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-100 text-xs text-slate-500">
                Belum ada anggota yang diterima. Jadilah kandidat pertama yang bergabung!
              </div>
            ) : (
              <div className="space-y-2.5">
                {acceptedMembers.map((member) => (
                  <div
                    key={member.id}
                    className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-100"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-full bg-[#5F7A65] text-white text-xs font-bold flex items-center justify-center shrink-0">
                        {member.applicant.fullName.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 truncate">
                          {member.applicant.fullName}
                        </p>
                        <p className="text-[11px] text-slate-500 truncate">
                          {member.applicant.department || "Mahasiswa"} •{" "}
                          {member.applicant.studentProfile?.parsedSkills
                            ?.slice(0, 3)
                            .join(", ")}
                        </p>
                      </div>
                    </div>
                    <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                      ✓ Bergabung
                    </span>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* KOLOM KANAN (1/3): PANEL AI ANALISIS & FORM LAMAR */}
        <div className="lg:sticky lg:top-8 space-y-6">
          <Card className="border-slate-200/90 bg-white rounded-xl shadow-sm overflow-hidden">
            <CardContent className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-[#5F7A65]" /> Analisis Kecocokan CV
                </h2>
                {!isOwner && (
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                      score >= 75
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-amber-50 text-amber-700 border-amber-200"
                    }`}
                  >
                    {score}% Match
                  </span>
                )}
              </div>

              {isOwner ? (
                <div className="space-y-3">
                  <div className="p-3.5 rounded-lg bg-[#7C9A82]/10 border border-[#7C9A82]/25 text-xs text-[#4D6452] space-y-1">
                    <p className="font-bold flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4" /> Kamu Pemilik Tim Ini
                    </p>
                    <p className="text-[11px] leading-relaxed">
                      Kelola kandidat yang melamar dan tinjau CV mereka melalui halaman Daftar Talenta.
                    </p>
                  </div>
                  <Link href="/student/talents" className="block">
                    <Button className="w-full bg-[#5F7A65] hover:bg-[#4D6452] text-white text-xs font-medium rounded-lg cursor-pointer">
                      Kelola Pelamar di Daftar Talenta
                    </Button>
                  </Link>
                </div>
              ) : (
                <>
                  <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 space-y-1">
                    <span className="font-bold text-slate-700 text-[11px] flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#5F7A65]" /> Evaluasi Profil Kamu:
                    </span>
                    <p className="text-[11px] text-slate-500 leading-relaxed">{reason}</p>
                  </div>

                  {userApplication ? (
                    <div className="space-y-3">
                      <div
                        className={`p-3.5 rounded-lg border text-xs space-y-1 ${
                          userApplication.status === "ACCEPTED"
                            ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                            : userApplication.status === "REJECTED"
                            ? "bg-rose-50 border-rose-200 text-rose-800"
                            : "bg-amber-50 border-amber-200 text-amber-800"
                        }`}
                      >
                        <p className="font-bold flex items-center gap-1.5">
                          {userApplication.status === "ACCEPTED" ? (
                            <>
                              <CheckCircle2 className="w-4 h-4" /> Lamaran Diterima!
                            </>
                          ) : userApplication.status === "REJECTED" ? (
                            <>
                              <XCircle className="w-4 h-4" /> Lamaran Ditolak
                            </>
                          ) : (
                            <>
                              <Clock className="w-4 h-4" /> Menunggu Review
                            </>
                          )}
                        </p>
                        {userApplication.coverNote && (
                          <p className="text-[11px] opacity-90 pt-1 italic">
                            &ldquo;{userApplication.coverNote}&rdquo;
                          </p>
                        )}
                      </div>

                      <Link href="/student/applications" className="block">
                        <Button
                          variant="outline"
                          className="w-full text-xs font-semibold border-slate-200 rounded-lg cursor-pointer"
                        >
                          Lihat di Lamaran Saya
                        </Button>
                      </Link>
                    </div>
                  ) : isFull ? (
                    <Button
                      disabled
                      className="w-full bg-slate-200 text-slate-500 text-xs font-medium rounded-lg"
                    >
                      {isResearch ? "Kuota Riset Terpenuhi" : "Tim Sudah Penuh"}
                    </Button>
                  ) : !hasCv ? (
                    <div className="space-y-3">
                      <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-[11px] text-amber-800 flex items-start gap-2">
                        <FileWarning className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                        <span>
                          Unggah dokumen CV PDF di halaman Profil terlebih dahulu sebelum mengajukan lamaran.
                        </span>
                      </div>
                      <Link href="/student/profile?reason=cv_required" className="block">
                        <Button className="w-full bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold rounded-lg cursor-pointer">
                          📄 Upload CV untuk Melamar
                        </Button>
                      </Link>
                    </div>
                  ) : (
                    <form action={applyWithCoverNoteAction} className="space-y-3 pt-1">
                      <input type="hidden" name="projectId" value={project.id} />

                      <div className="space-y-1.5">
                        <label
                          htmlFor="coverNote"
                          className="text-[11px] font-semibold text-slate-700 block"
                        >
                          Catatan Singkat / Motivasi (Opsional)
                        </label>
                        <textarea
                          id="coverNote"
                          name="coverNote"
                          rows={3}
                          placeholder={
                            isResearch
                              ? "Tuliskan ketertarikan riset atau pengalaman relevan Anda..."
                              : "Perkenalkan peran dan kontribusi yang bisa Anda bawa ke tim..."
                          }
                          className="w-full rounded-lg border border-slate-200 p-2.5 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#5F7A65]"
                        />
                      </div>

                      <Button
                        type="submit"
                        className="w-full bg-[#5F7A65] hover:bg-[#4D6452] text-white text-xs font-medium rounded-lg gap-1.5 shadow-sm shadow-[#5F7A65]/20 cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" />
                        {isResearch ? "Kirim Lamaran Riset" : "Ajukan Gabung Tim"}
                      </Button>
                    </form>
                  )}
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}