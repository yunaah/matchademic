import React from "react"
import Link from "next/link"
import { redirect } from "next/navigation"
import { revalidatePath } from "next/cache"
import { db } from "@/lib/db"
import { getCurrentUser } from "@/lib/auth"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  Users,
  Sparkles,
  CheckCircle2,
  XCircle,
  FileText,
  GraduationCap,
  BookOpen,
  ExternalLink,
  MessageSquareQuote,
} from "lucide-react"

interface Props {
  searchParams: Promise<{ status?: string; projectId?: string }>
}

export default async function LecturerApplicantsPage({ searchParams }: Props) {
  const currentLecturer = await getCurrentUser()
  if (!currentLecturer || currentLecturer.role !== "LECTURER") {
    redirect("/login")
  }

  if (!currentLecturer.lecturerProfile?.isVerified) {
    redirect("/lecturer/pending-verification")
  }

  const { status: statusFilter, projectId: projectFilter } = await searchParams

  // Server Action: Terima atau Tolak Pelamar Riset
  async function reviewApplicantAction(formData: FormData) {
    "use server"

    const user = await getCurrentUser()
    if (!user || user.role !== "LECTURER") redirect("/login")

    const applicationId = formData.get("applicationId") as string
    const decision = formData.get("decision") as "ACCEPTED" | "REJECTED"
    if (!applicationId || !decision) return

    const application = await db.application.findUnique({
      where: { id: applicationId },
      include: { project: true },
    })

    if (!application || application.project.authorId !== user.id) return

    await db.application.update({
      where: { id: applicationId },
      data: { status: decision },
    })

    // Jika diterima, cek apakah kuota sudah penuh -> otomatis tutup rekrutmen
    if (decision === "ACCEPTED") {
      const acceptedCount = await db.application.count({
        where: {
          projectId: application.projectId,
          status: "ACCEPTED",
        },
      })

      if (acceptedCount >= application.project.maxApplicants) {
        await db.project.update({
          where: { id: application.projectId },
          data: { status: "CLOSED" },
        })
      }
    }

    revalidatePath("/lecturer/applicants")
    revalidatePath("/lecturer/dashboard")
    revalidatePath(`/student/projects/${application.projectId}`)
    revalidatePath("/student/applications")
    revalidatePath("/student/research")
  }

  async function resetDecisionAction(formData: FormData) {
    "use server"

    const user = await getCurrentUser()
    if (!user || user.role !== "LECTURER") redirect("/login")

    const applicationId = formData.get("applicationId") as string
    if (!applicationId) return

    const application = await db.application.findUnique({
      where: { id: applicationId },
      include: { project: true },
    })

    if (!application || application.project.authorId !== user.id) return

    await db.application.update({
      where: { id: applicationId },
      data: { status: "PENDING" },
    })

    // Jika proyek sempat CLOSED karena kuota penuh, buka kembali karena sekarang berkurang 1
    if (application.project.status === "CLOSED") {
      await db.project.update({
        where: { id: application.projectId },
        data: { status: "OPEN" },
      })
    }

    revalidatePath("/lecturer/applicants")
    revalidatePath("/lecturer/dashboard")
    revalidatePath(`/student/projects/${application.projectId}`)
    revalidatePath("/student/applications")
    revalidatePath("/student/research")
  }

  const myResearchProjects = await db.project.findMany({
    where: {
      authorId: currentLecturer.id,
      category: "RESEARCH",
      ...(projectFilter ? { id: projectFilter } : {}),
    },
    include: {
      applications: {
        where: statusFilter
          ? { status: statusFilter as "PENDING" | "ACCEPTED" | "REJECTED" }
          : undefined,
        include: {
          applicant: {
            include: {
              studentProfile: true,
            },
          },
        },
        orderBy: [{ matchScore: "desc" }, { createdAt: "desc" }],
      },
    },
    orderBy: { createdAt: "desc" },
  })

  const totalApplicantsCount = myResearchProjects.reduce(
    (acc, p) => acc + p.applications.length,
    0
  )

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-6 w-full">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Users className="w-6 h-6 text-[#5F7A65]" /> Seleksi Asisten Riset &amp; Peneliti
          </h1>
          <p className="text-xs text-slate-500">
            Tinjau CV PDF, catatan motivasi, dan skor kecocokan AI untuk kandidat mahasiswa yang melamar ke riset Anda.
          </p>
        </div>

        {/* FILTER TAB STATUS */}
        <div className="flex flex-wrap items-center gap-1.5 bg-white p-1.5 rounded-xl border border-slate-200/80">
          {[
            { label: "Semua", href: "/lecturer/applicants", active: !statusFilter },
            { label: "Perlu Review", href: "/lecturer/applicants?status=PENDING", active: statusFilter === "PENDING" },
            { label: "Diterima", href: "/lecturer/applicants?status=ACCEPTED", active: statusFilter === "ACCEPTED" },
            { label: "Ditolak", href: "/lecturer/applicants?status=REJECTED", active: statusFilter === "REJECTED" },
          ].map((tab) => (
            <Link
              key={tab.label}
              href={tab.href}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                tab.active
                  ? "bg-[#5F7A65] text-white shadow-sm"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              {tab.label}
            </Link>
          ))}
        </div>
      </div>

      {/* DAFTAR RISET & PELAMAR */}
      {myResearchProjects.length === 0 || totalApplicantsCount === 0 ? (
        <Card className="border-dashed border-2 border-slate-200 p-12 text-center bg-white rounded-2xl space-y-3">
          <div className="w-16 h-16 bg-[#7C9A82]/10 text-[#5F7A65] rounded-2xl flex items-center justify-center mx-auto">
            <Users className="w-8 h-8" />
          </div>
          <div className="space-y-1 max-w-md mx-auto">
            <h3 className="font-bold text-slate-900 text-base">Belum Ada Pelamar Ditemukan</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Belum ada mahasiswa yang sesuai dengan filter ini untuk topik riset Anda saat ini.
            </p>
          </div>
        </Card>
      ) : (
        <div className="space-y-8">
          {myResearchProjects.map((project) => {
            const acceptedCount = project.applications.filter((a) => a.status === "ACCEPTED").length

            return (
              <Card
                key={project.id}
                className="border-slate-200/90 shadow-sm bg-white rounded-xl overflow-hidden"
              >
                <CardHeader className="bg-slate-50/50 border-b border-slate-100">
                  <div className="flex flex-wrap justify-between items-center gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#7C9A82]/15 text-[#4D6452] flex items-center gap-1">
                        <BookOpen className="w-3 h-3" /> {project.tags[0] || "Topik Riset"}
                      </span>
                      <span
                        className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
                          project.status === "CLOSED"
                            ? "bg-slate-100 text-slate-600 border-slate-200"
                            : "bg-emerald-50 text-emerald-700 border-emerald-200"
                        }`}
                      >
                        {project.status === "CLOSED" ? "Rekrutmen Ditutup" : "Rekrutmen Aktif"}
                      </span>
                    </div>
                    <span className="text-xs text-slate-500 font-semibold">
                      Diterima: {acceptedCount}/{project.maxApplicants} Asisten ({project.applications.length} Pelamar)
                    </span>
                  </div>
                  <CardTitle className="text-lg font-bold text-slate-900 pt-1">
                    {project.title}
                  </CardTitle>
                  <CardDescription className="text-xs text-slate-500 line-clamp-2">
                    {project.description}
                  </CardDescription>
                </CardHeader>

                <CardContent className="p-6 space-y-4">
                  <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Daftar Pelamar ({project.applications.length})
                  </h4>

                  <div className="space-y-4">
                    {project.applications.map((app) => {
                      const resumeUrl = app.applicant.studentProfile?.resumeUrl
                      const gpa = app.applicant.studentProfile?.gpa
                      const nim = app.applicant.studentProfile?.nim

                      return (
                        <div
                          key={app.id}
                          className="p-4 rounded-xl border border-slate-200 hover:border-[#7C9A82]/50 transition-all bg-white space-y-3"
                        >
                          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-[#7C9A82]/15 text-[#4D6452] font-bold flex items-center justify-center text-sm shrink-0">
                                {app.applicant.fullName.charAt(0)}
                              </div>
                              <div>
                                <div className="flex items-center gap-2 flex-wrap">
                                  <h5 className="font-bold text-slate-900 text-sm">
                                    {app.applicant.fullName}
                                  </h5>
                                  {nim && (
                                    <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                                      NIM {nim}
                                    </span>
                                  )}
                                  {gpa && (
                                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700">
                                      IPK {gpa.toFixed(2)}
                                    </span>
                                  )}
                                </div>
                                  <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                                    <GraduationCap className="w-3.5 h-3.5" />{" "}
                                    {app.applicant.department || "Program Studi Belum Diatur"}
                                    {app.applicant.institution ? ` • ${app.applicant.institution}` : ""}
                                  </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-2">
                              {app.matchScore && (
                                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
                                  <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                                  {Math.round(app.matchScore)}% Match
                                </div>
                              )}

                              {app.status === "ACCEPTED" && (
                                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800">
                                  ✓ Diterima
                                </span>
                              )}
                              {app.status === "REJECTED" && (
                                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-rose-100 text-rose-800">
                                  ✕ Ditolak
                                </span>
                              )}
                            </div>
                          </div>

                          {/* SKILL UTAMA DARI CV */}
                          {app.applicant.studentProfile?.parsedSkills &&
                            app.applicant.studentProfile.parsedSkills.length > 0 && (
                              <div className="space-y-1">
                                <span className="text-[10px] font-semibold text-slate-400 uppercase">
                                  Skill Dideteksi AI:
                                </span>
                                <div className="flex flex-wrap gap-1">
                                  {app.applicant.studentProfile.parsedSkills.map((skill, i) => (
                                    <span
                                      key={i}
                                      className="text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-medium"
                                    >
                                      {skill}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}

                          {/* COVER NOTE PELAMAR */}
                          {app.coverNote && (
                            <div className="text-xs text-slate-700 bg-[#7C9A82]/10 p-2.5 rounded-lg border border-[#7C9A82]/20 flex items-start gap-2">
                              <MessageSquareQuote className="w-4 h-4 text-[#5F7A65] shrink-0 mt-0.5" />
                              <div>
                                <span className="font-semibold text-[#4D6452] block text-[11px]">
                                  Catatan Motivasi Pelamar:
                                </span>
                                <p className="italic mt-0.5">&ldquo;{app.coverNote}&rdquo;</p>
                              </div>
                            </div>
                          )}

                          {/* ANALISIS AI MATCH REASON */}
                          {app.matchReason && (
                            <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                              <strong className="text-[#5F7A65]">Analisis AI Matcher:</strong>{" "}
                              {app.matchReason}
                            </p>
                          )}

                          {/* AKSI DOSEN */}
                          <div className="pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100">
                            {resumeUrl ? (
                              <a
                                href={resumeUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#5F7A65]/40 bg-[#7C9A82]/10 hover:bg-[#7C9A82]/20 text-[#4D6452] text-xs font-semibold transition-colors"
                              >
                                <FileText className="w-3.5 h-3.5" /> Lihat &amp; Unduh CV (PDF)
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            ) : (
                              <span className="text-xs text-slate-400 italic flex items-center gap-1">
                                <FileText className="w-3.5 h-3.5" /> File PDF CV Tidak Tersedia
                              </span>
                            )}

                            {/* <div className="flex gap-2">
                              {app.status !== "REJECTED" && (
                                <form action={reviewApplicantAction}>
                                  <input type="hidden" name="applicationId" value={app.id} />
                                  <input type="hidden" name="decision" value="REJECTED" />
                                  <Button
                                    type="submit"
                                    size="sm"
                                    variant="outline"
                                    className="text-xs text-rose-600 hover:bg-rose-50 border-rose-200 rounded-lg gap-1 cursor-pointer"
                                  >
                                    <XCircle className="w-3.5 h-3.5" /> Tolak
                                  </Button>
                                </form>
                              )}

                              {app.status !== "ACCEPTED" && (
                                <form action={reviewApplicantAction}>
                                  <input type="hidden" name="applicationId" value={app.id} />
                                  <input type="hidden" name="decision" value="ACCEPTED" />
                                  <Button
                                    type="submit"
                                    size="sm"
                                    className="text-xs bg-[#5F7A65] hover:bg-[#4D6452] text-white rounded-lg gap-1 shadow-sm cursor-pointer"
                                  >
                                    <CheckCircle2 className="w-3.5 h-3.5" /> Terima Asisten
                                  </Button>
                                </form>
                              )}
                            </div> */}

                            <div className="flex items-center gap-2">
  {app.status === "PENDING" || app.status === "REVIEWING" ? (
    <>
      <form action={reviewApplicantAction}>
        <input type="hidden" name="applicationId" value={app.id} />
        <input type="hidden" name="decision" value="REJECTED" />
        <Button
          type="submit"
          size="sm"
          variant="outline"
          className="text-xs text-rose-600 hover:bg-rose-50 border-rose-200 rounded-lg gap-1 cursor-pointer"
        >
          <XCircle className="w-3.5 h-3.5" /> Tolak
        </Button>
      </form>

      <form action={reviewApplicantAction}>
        <input type="hidden" name="applicationId" value={app.id} />
        <input type="hidden" name="decision" value="ACCEPTED" />
        <Button
          type="submit"
          size="sm"
          className="text-xs bg-[#5F7A65] hover:bg-[#4D6452] text-white rounded-lg gap-1 shadow-sm cursor-pointer"
        >
          <CheckCircle2 className="w-3.5 h-3.5" /> Terima Asisten
        </Button>
      </form>
    </>
  ) : (
    <div className="flex items-center gap-3">
      <span
        className={`text-xs font-medium ${
          app.status === "ACCEPTED" ? "text-emerald-700" : "text-rose-700"
        }`}
      >
        {app.status === "ACCEPTED"
          ? "Keputusan: Diterima sebagai asisten"
          : "Keputusan: Lamaran ditolak"}
      </span>

      <form action={resetDecisionAction}>
        <input type="hidden" name="applicationId" value={app.id} />
        <Button
          type="submit"
          size="sm"
          variant="ghost"
          className="text-[11px] h-7 px-2.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg cursor-pointer"
        >
          Ubah Keputusan
        </Button>
      </form>
    </div>
  )}
</div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}