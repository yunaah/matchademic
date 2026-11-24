import React from "react"
import Link from "next/link"
import { redirect } from "next/navigation"
import { revalidatePath } from "next/cache"
import { db } from "@/lib/db"
import { getCurrentUser } from "@/lib/auth"
import {
  StudentTeamToast,
  ToggleTeamStatusButton,
  DeleteTeamButton,
} from "@/components/StudentTeamFeedback"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  Users,
  Trophy,
  Plus,
  Sparkles,
  CheckCircle2,
  XCircle,
  FileText,
  GraduationCap,
  Download,
  Clock,
  FileX2,
  Pencil,
} from "lucide-react"

export default async function TalentRecruitmentPage({
  searchParams,
}: {
  searchParams: Promise<{ action?: string }>
}) {
  const currentUser = await getCurrentUser()
  if (!currentUser || currentUser.role !== "STUDENT") {
    redirect("/login")
  }

  const { action } = await searchParams

  // Server Action: Toggle Status OPEN <-> CLOSED
  async function toggleTeamStatusAction(formData: FormData) {
    "use server"
    const user = await getCurrentUser()
    if (!user || user.role !== "STUDENT") redirect("/login")

    const projectId = formData.get("projectId") as string
    const nextStatus = formData.get("nextStatus") as "OPEN" | "CLOSED"
    if (!projectId || !nextStatus) return

    await db.project.updateMany({
      where: { id: projectId, authorId: user.id, category: "COMPETITION" },
      data: { status: nextStatus },
    })

    revalidatePath("/student/talents")
    revalidatePath("/student/competitions")
    revalidatePath("/student/dashboard")
    revalidatePath("/student/ai-matcher")

    redirect(`/student/talents?action=${nextStatus === "CLOSED" ? "closed" : "opened"}`)
  }

  // Server Action: Hapus Lowongan Tim Lomba
  async function deleteTeamAction(formData: FormData) {
    "use server"
    const user = await getCurrentUser()
    if (!user || user.role !== "STUDENT") redirect("/login")

    const projectId = formData.get("projectId") as string
    if (!projectId) return

    await db.project.deleteMany({
      where: { id: projectId, authorId: user.id, category: "COMPETITION" },
    })

    revalidatePath("/student/talents")
    revalidatePath("/student/competitions")
    revalidatePath("/student/dashboard")
    revalidatePath("/student/applications")

    redirect("/student/talents?action=deleted")
  }

  // Server Action: Terima atau Tolak Pelamar Tim Lomba
  async function updateApplicationStatusAction(formData: FormData) {
    "use server"

    const user = await getCurrentUser()
    if (!user) redirect("/login")

    const applicationId = formData.get("applicationId") as string
    const decision = formData.get("decision") as "ACCEPTED" | "REJECTED"
    if (!applicationId || !["ACCEPTED", "REJECTED"].includes(decision)) return

    const application = await db.application.findUnique({
      where: { id: applicationId },
      include: {
        project: {
          include: {
            applications: {
              where: { status: "ACCEPTED" },
            },
          },
        },
      },
    })

    if (!application || application.project.authorId !== user.id) return

    if (
      decision === "ACCEPTED" &&
      application.project.applications.length >= application.project.maxApplicants
    ) {
      return
    }

    await db.application.update({
      where: { id: applicationId },
      data: { status: decision },
    })

    if (decision === "ACCEPTED") {
      const newAcceptedTotal = application.project.applications.length + 1
      if (newAcceptedTotal >= application.project.maxApplicants) {
        await db.project.update({
          where: { id: application.projectId },
          data: { status: "CLOSED" },
        })
      }
    }

    revalidatePath("/student/talents")
    revalidatePath("/student/dashboard")
    revalidatePath("/student/competitions")
    revalidatePath("/student/applications")
    revalidatePath(`/student/projects/${application.projectId}`)
  }

  // Server Action: Ubah / Reset Keputusan Pelamar ke PENDING
  async function resetDecisionAction(formData: FormData) {
    "use server"

    const user = await getCurrentUser()
    if (!user) redirect("/login")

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

    if (application.project.status === "CLOSED") {
      await db.project.update({
        where: { id: application.projectId },
        data: { status: "OPEN" },
      })
    }

    revalidatePath("/student/talents")
    revalidatePath("/student/dashboard")
    revalidatePath("/student/competitions")
    revalidatePath("/student/applications")
    revalidatePath(`/student/projects/${application.projectId}`)
  }

  const myPostedProjects = await db.project.findMany({
    where: {
      authorId: currentUser.id,
      category: "COMPETITION",
    },
    include: {
      applications: {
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
    orderBy: {
      createdAt: "desc",
    },
  })

  return (
    <>
      <StudentTeamToast action={action} />

      <div className="p-8 max-w-6xl mx-auto space-y-8 w-full">
        {/* HEADER */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
              <Users className="w-6 h-6 text-[#5F7A65]" /> Seleksi Talenta &amp; Pelamar Tim
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Kelola tim lomba yang kamu buat, tinjau CV PDF pelamar, dan terima kandidat terbaik.
            </p>
          </div>

          <Link href="/student/teams/create">
            <Button className="bg-[#5F7A65] hover:bg-[#4D6452] text-white text-xs font-medium rounded-lg gap-2 shadow-sm shadow-[#5F7A65]/20 cursor-pointer">
              <Plus className="w-4 h-4" /> Buat Tim Lomba Baru
            </Button>
          </Link>
        </div>

        {/* STATE 1: JIKA BELUM MEMBUAT TIM LOMBA */}
        {myPostedProjects.length === 0 ? (
          <Card className="border-dashed border-2 border-slate-200 p-12 text-center bg-white rounded-2xl space-y-4">
            <div className="w-16 h-16 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center mx-auto border border-amber-200/60">
              <Trophy className="w-8 h-8" />
            </div>
            <div className="space-y-1 max-w-md mx-auto">
              <h3 className="font-bold text-slate-900 text-base">Kamu Belum Membuka Lowongan Tim</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Halaman ini khusus untuk menyaring pelamar tim lombamu. Buka lowongan tim lomba terlebih dahulu untuk mulai menerima kandidat!
              </p>
            </div>
            <div className="pt-2">
              <Link href="/student/teams/create">
                <Button className="bg-[#5F7A65] hover:bg-[#4D6452] text-white text-xs font-medium rounded-lg gap-2 shadow-sm cursor-pointer">
                  <Plus className="w-4 h-4" /> Buat Lowongan Tim Lomba
                </Button>
              </Link>
            </div>
          </Card>
        ) : (
          /* STATE 2: TAMPILKAN TIM LOMBA & DAFTAR PELAMARNYA */
          <div className="space-y-8">
            {myPostedProjects.map((project) => {
              const acceptedCount = project.applications.filter(
                (a) => a.status === "ACCEPTED"
              ).length
              const isQuotaFull = acceptedCount >= project.maxApplicants
              const isClosed = project.status === "CLOSED"

              return (
                <Card
                  key={project.id}
                  className="border-slate-200/90 shadow-sm bg-white rounded-xl overflow-hidden py-0 gap-0"
                >
                  <CardHeader className="bg-slate-50/70 border-b border-slate-100 p-6 space-y-3">
                    <div className="flex flex-wrap justify-between items-center gap-3">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200/60">
                          🏆 {project.tags[0] || "Tim Lomba Kamu"}
                        </span>
                        {isQuotaFull ? (
                          <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                            ✓ Kuota Tim Terpenuhi
                          </span>
                        ) : isClosed ? (
                          <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-200/80 text-slate-700">
                            Ditutup Sementara
                          </span>
                        ) : (
                          <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#7C9A82]/15 text-[#4D6452]">
                            ● Rekrutmen Aktif
                          </span>
                        )}
                        <span className="text-xs text-slate-600 font-semibold">
                          • Diterima: {acceptedCount}/{project.maxApplicants} Anggota ({project.applications.length} Pelamar)
                        </span>
                      </div>

                      {/* AKSI CRUD TIM LOMBA (EDIT, TUTUP/BUKA, HAPUS) */}
                      <div className="flex items-center gap-1.5">
                        <Link href={`/student/teams/create?editId=${project.id}`}>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="text-[11px] h-8 px-3 border-slate-200 text-slate-600 hover:text-[#5F7A65] gap-1 rounded-lg cursor-pointer"
                          >
                            <Pencil className="w-3 h-3" /> Edit
                          </Button>
                        </Link>

                        <ToggleTeamStatusButton
                          projectId={project.id}
                          projectTitle={project.title}
                          isClosed={isClosed}
                          acceptedCount={acceptedCount}
                          totalApplicants={project.applications.length}
                          maxApplicants={project.maxApplicants}
                          toggleAction={toggleTeamStatusAction}
                        />

                        <DeleteTeamButton
                          projectId={project.id}
                          projectTitle={project.title}
                          deleteAction={deleteTeamAction}
                        />
                      </div>
                    </div>

                    <div>
                      <CardTitle className="text-lg font-bold text-slate-900">
                        {project.title}
                      </CardTitle>
                      <CardDescription className="text-xs text-slate-500 leading-relaxed mt-1">
                        {project.description}
                      </CardDescription>
                    </div>
                  </CardHeader>

                  <CardContent className="p-6 space-y-4">
                    <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                      Daftar Pelamar ({project.applications.length})
                    </h4>

                    {project.applications.length === 0 ? (
                      <p className="text-xs text-slate-400 italic py-4">
                        Belum ada mahasiswa yang melamar ke tim ini.
                      </p>
                    ) : (
                      <div className="space-y-4">
                        {project.applications.map((app) => {
                          const resumeUrl = app.applicant.studentProfile?.resumeUrl
                          const parsedSkills = app.applicant.studentProfile?.parsedSkills || []
                          const gpa = app.applicant.studentProfile?.gpa

                          return (
                            <div
                              key={app.id}
                              className={`p-4 rounded-xl border transition-all space-y-3 ${
                                app.status === "ACCEPTED"
                                  ? "border-emerald-300 bg-emerald-50/25"
                                  : app.status === "REJECTED"
                                  ? "border-slate-200 bg-slate-50/60 opacity-75"
                                  : "border-slate-200 hover:border-[#7C9A82]/50 bg-white"
                              }`}
                            >
                              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                                <div className="flex items-center gap-3">
                                  <div className="w-10 h-10 rounded-full bg-[#7C9A82]/15 text-[#4D6452] font-bold flex items-center justify-center text-sm shrink-0">
                                    {app.applicant.fullName.charAt(0).toUpperCase()}
                                  </div>
                                  <div>
                                    <div className="flex items-center gap-2 flex-wrap">
                                      <h5 className="font-bold text-slate-900 text-sm">
                                        {app.applicant.fullName}
                                      </h5>
                                      {gpa && (
                                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                                          IPK {gpa.toFixed(2)}
                                        </span>
                                      )}
                                    </div>
                                    <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                                      <GraduationCap className="w-3.5 h-3.5 shrink-0" />
                                      {app.applicant.department || "Mahasiswa"} •{" "}
                                      {app.applicant.institution}
                                    </p>
                                  </div>
                                </div>

                                <div className="flex items-center gap-2">
                                  {app.status === "ACCEPTED" && (
                                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                                      <CheckCircle2 className="w-3.5 h-3.5" /> Diterima
                                    </span>
                                  )}
                                  {app.status === "REJECTED" && (
                                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-100 text-rose-700 text-xs font-bold">
                                      <XCircle className="w-3.5 h-3.5" /> Ditolak
                                    </span>
                                  )}
                                  {app.status === "PENDING" && (
                                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-xs font-semibold">
                                      <Clock className="w-3.5 h-3.5" /> Menunggu Keputusan
                                    </span>
                                  )}

                                  {app.matchScore && (
                                    <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
                                      <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                                      {app.matchScore}% Match
                                    </div>
                                  )}
                                </div>
                              </div>

                              {parsedSkills.length > 0 && (
                                <div className="space-y-1">
                                  <span className="text-[10px] font-semibold text-slate-400 uppercase">
                                    Skill Dideteksi AI:
                                  </span>
                                  <div className="flex flex-wrap gap-1.5">
                                    {parsedSkills.map((skill, i) => (
                                      <span
                                        key={i}
                                        className="text-[10px] font-medium bg-slate-100 text-slate-700 px-2 py-0.5 rounded"
                                      >
                                        {skill}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {app.matchReason && (
                                <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                                  <strong className="text-[#5F7A65]">Analisis AI:</strong>{" "}
                                  {app.matchReason}
                                </p>
                              )}

                              {app.coverNote && (
                                <p className="text-xs text-slate-600 bg-amber-50/40 p-2.5 rounded-lg border border-amber-100 italic">
                                  <strong className="not-italic text-slate-700">Catatan Pelamar:</strong>{" "}
                                  &ldquo;{app.coverNote}&rdquo;
                                </p>
                              )}

                              <div className="pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100">
                                {resumeUrl ? (
                                  <a
                                    href={resumeUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    download={`CV_${app.applicant.fullName.replace(/\s+/g, "_")}.pdf`}
                                  >
                                    <Button
                                      type="button"
                                      variant="outline"
                                      size="sm"
                                      className="text-xs gap-1.5 border-[#5F7A65]/40 text-[#4D6452] hover:bg-[#7C9A82]/10 rounded-lg cursor-pointer"
                                    >
                                      <FileText className="w-3.5 h-3.5" /> Lihat &amp; Unduh CV (PDF)
                                      <Download className="w-3 h-3 ml-0.5" />
                                    </Button>
                                  </a>
                                ) : (
                                  <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-400 bg-slate-100 px-3 py-1.5 rounded-lg">
                                    <FileX2 className="w-3.5 h-3.5" /> File PDF CV Tidak Tersedia
                                  </span>
                                )}

                                {app.status === "PENDING" ? (
                                  <div className="flex items-center gap-2">
                                    <form action={updateApplicationStatusAction}>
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

                                    <form action={updateApplicationStatusAction}>
                                      <input type="hidden" name="applicationId" value={app.id} />
                                      <input type="hidden" name="decision" value="ACCEPTED" />
                                      <Button
                                        type="submit"
                                        size="sm"
                                        disabled={isQuotaFull}
                                        className="text-xs bg-[#5F7A65] hover:bg-[#4D6452] text-white rounded-lg gap-1 shadow-sm cursor-pointer disabled:opacity-50"
                                      >
                                        <CheckCircle2 className="w-3.5 h-3.5" /> Terima Anggota
                                      </Button>
                                    </form>
                                  </div>
                                ) : (
                                  <div className="flex items-center gap-3">
                                    <span
                                      className={`text-xs font-medium ${
                                        app.status === "ACCEPTED"
                                          ? "text-emerald-700"
                                          : "text-rose-700"
                                      }`}
                                    >
                                      {app.status === "ACCEPTED"
                                        ? "Keputusan: Diterima sebagai anggota"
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
                          )
                        })}
                      </div>
                    )}
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}
      </div>
    </>
  )
}