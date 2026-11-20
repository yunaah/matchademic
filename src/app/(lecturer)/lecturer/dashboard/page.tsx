import React from "react"
import Link from "next/link"
import { redirect } from "next/navigation"
import { revalidatePath } from "next/cache"
import { db } from "@/lib/db"
import { getCurrentUser } from "@/lib/auth"
import { LecturerActionToast, DeleteProjectButton, ToggleProjectStatusButton } from "@/components/LecturerFeedback"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  BookOpen,
  Users,
  PlusCircle,
  Search,
  Sparkles,
  ArrowUpRight,
  CheckCircle2,
  GraduationCap,
  Pencil,
} from "lucide-react"

export default async function LecturerDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; action?: string }>
}) {
  const currentUser = await getCurrentUser()
  if (!currentUser || currentUser.role !== "LECTURER") {
    redirect("/login")
  }

  if (!currentUser.lecturerProfile?.isVerified) {
    redirect("/lecturer/pending-verification")
  }

  const { q, action } = await searchParams
  const searchQuery = q?.trim() || ""

  // Server Action: Toggle Status OPEN <-> CLOSED
  async function toggleProjectStatusAction(formData: FormData) {
    "use server"
    const user = await getCurrentUser()
    if (!user || user.role !== "LECTURER") redirect("/login")

    const projectId = formData.get("projectId") as string
    const nextStatus = formData.get("nextStatus") as "OPEN" | "CLOSED"
    if (!projectId || !nextStatus) return

    await db.project.updateMany({
      where: { id: projectId, authorId: user.id },
      data: { status: nextStatus },
    })

    revalidatePath("/lecturer/dashboard")
    revalidatePath("/student/research")
    revalidatePath("/student/dashboard")
    revalidatePath("/student/ai-matcher")

    redirect(`/lecturer/dashboard?action=${nextStatus === "CLOSED" ? "closed" : "opened"}`)
  }

  // Server Action: Hapus Lowongan Riset
  async function deleteProjectAction(formData: FormData) {
    "use server"
    const user = await getCurrentUser()
    if (!user || user.role !== "LECTURER") redirect("/login")

    const projectId = formData.get("projectId") as string
    if (!projectId) return

    await db.project.deleteMany({
      where: { id: projectId, authorId: user.id },
    })

    revalidatePath("/lecturer/dashboard")
    revalidatePath("/lecturer/applicants")
    revalidatePath("/student/research")
    revalidatePath("/student/dashboard")

    redirect("/lecturer/dashboard?action=deleted")
  }

  const myResearchProjects = await db.project.findMany({
    where: {
      authorId: currentUser.id,
      category: "RESEARCH",
      ...(searchQuery
        ? {
            OR: [
              { title: { contains: searchQuery, mode: "insensitive" } },
              { description: { contains: searchQuery, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    include: {
      applications: {
        include: {
          applicant: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  })

  const totalProjects = myResearchProjects.length
  const totalApplicants = myResearchProjects.reduce((acc, p) => acc + p.applications.length, 0)
  const totalAccepted = myResearchProjects.reduce(
    (acc, p) => acc + p.applications.filter((a) => a.status === "ACCEPTED").length,
    0
  )

  return (
    <>
      {/* NOTIFIKASI FEEDBACK MELAYANG */}
      <LecturerActionToast action={action} />

      {/* HEADER NAVBAR DOSEN */}
      <header className="h-16 bg-white border-b border-slate-200 px-8 flex items-center justify-between sticky top-0 z-10">
        <form action="/lecturer/dashboard" method="GET" className="relative w-96">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <Input
            name="q"
            defaultValue={searchQuery}
            placeholder="Cari judul riset buatan Anda lalu tekan Enter..."
            className="pl-9 bg-slate-50 border-slate-200 focus-visible:ring-[#5F7A65] text-xs h-9 rounded-lg"
          />
        </form>
        <div className="flex items-center gap-3">
          <Link href="/lecturer/create-research">
            <Button className="bg-[#5F7A65] hover:bg-[#4D6452] text-white shadow-sm shadow-[#5F7A65]/30 text-xs font-medium gap-2 rounded-lg cursor-pointer">
              <PlusCircle className="w-4 h-4" /> Buat Lowongan Riset
            </Button>
          </Link>
        </div>
      </header>

      {/* DASHBOARD BODY */}
      <main className="p-8 space-y-8 max-w-7xl mx-auto w-full">
        {/* HERO BANNER PORTAL DOSEN */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#2D3A2F] via-[#3E5041] to-[#5F7A65] p-8 text-white shadow-lg shadow-[#5F7A65]/10">
          <div className="relative z-10 max-w-2xl space-y-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-white/10 backdrop-blur-md text-[#E1EADF] border border-white/10">
              <Sparkles className="w-3.5 h-3.5 text-[#A3BEA8]" /> Verified Lecturer Portal
            </span>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
              Selamat Datang, {currentUser.fullName}
            </h1>
            <p className="text-slate-200 text-xs md:text-sm leading-relaxed">
              Kelola topik penelitian, publikasikan lowongan asisten riset, dan seleksi kandidat peneliti mahasiswa dengan bantuan AI CV Matcher.
            </p>
          </div>
          <div className="absolute right-[-20px] bottom-[-40px] opacity-10 pointer-events-none">
            <GraduationCap className="w-80 h-80 text-white" />
          </div>
        </div>

        {/* STATS SUMMARY BAR */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-[#7C9A82]/10 flex items-center justify-center text-[#5F7A65] shrink-0">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">Riset Dipublikasi</p>
              <p className="text-xl font-bold text-slate-900 mt-0.5">{totalProjects} Projek</p>
            </div>
          </div>

          <Link href="/lecturer/applicants" className="block transition-transform hover:scale-[1.01]">
            <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-sm flex items-center justify-between hover:border-amber-400/60 hover:shadow-md transition-all cursor-pointer">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-lg bg-amber-50 flex items-center justify-center text-amber-600 shrink-0 border border-amber-200/50">
                  <Users className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500">Total Pelamar Masuk</p>
                  <p className="text-xl font-bold text-amber-600 mt-0.5">{totalApplicants} Mahasiswa</p>
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-amber-600" />
            </div>
          </Link>

          <Link href="/lecturer/applicants?status=ACCEPTED" className="block transition-transform hover:scale-[1.01]">
            <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-sm flex items-center justify-between hover:border-emerald-500/50 hover:shadow-md transition-all cursor-pointer">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600 shrink-0 border border-emerald-200/50">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500">Asisten Diterima</p>
                  <p className="text-xl font-bold text-emerald-600 mt-0.5">{totalAccepted} Mahasiswa</p>
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-emerald-600" />
            </div>
          </Link>
        </div>

        {/* DAFTAR LOWONGAN RISET DOSEN */}
        <section className="space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-[#5F7A65]" /> Daftar Lowongan Riset Anda
              </h2>
              <p className="text-xs text-slate-500">
                {searchQuery
                  ? `Menampilkan hasil pencarian "${searchQuery}" (${myResearchProjects.length} riset)`
                  : "Kelola kuota, status rekrutmen, dan seleksi asisten untuk setiap topik riset Anda."}
              </p>
            </div>

            <Link href="/lecturer/create-research">
              <Button size="sm" className="bg-[#5F7A65] hover:bg-[#4D6452] text-white text-xs gap-1.5 rounded-lg cursor-pointer">
                <PlusCircle className="w-3.5 h-3.5" /> Tambah Lowongan Baru
              </Button>
            </Link>
          </div>

          {myResearchProjects.length === 0 ? (
            <div className="text-center py-16 border border-dashed rounded-2xl bg-white space-y-3">
              <p className="text-slate-500 font-semibold text-sm">
                {searchQuery ? "Tidak Ada Riset yang Cocok" : "Anda Belum Memublikasikan Lowongan Riset"}
              </p>
              <p className="text-slate-400 text-xs max-w-sm mx-auto">
                Buat lowongan riset baru untuk merekrut asisten laboratorium atau mahasiswa peneliti.
              </p>
              <Link href="/lecturer/create-research">
                <Button className="bg-[#5F7A65] hover:bg-[#4D6452] text-white text-xs rounded-lg mt-2 cursor-pointer">
                  <PlusCircle className="w-4 h-4 mr-1.5" /> Buat Lowongan Riset
                </Button>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {myResearchProjects.map((project) => {
                const pendingCount = project.applications.filter((a) => a.status === "PENDING").length
                const acceptedCount = project.applications.filter((a) => a.status === "ACCEPTED").length
                const isClosed = project.status === "CLOSED"

                return (
                  <Card
                    key={project.id}
                    className="border-slate-200/90 shadow-sm hover:shadow-md transition-all flex flex-col justify-between bg-white rounded-xl overflow-hidden group"
                  >
                    <CardHeader className="space-y-3 pb-3">
                      <div className="flex justify-between items-center gap-2">
                        <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#7C9A82]/15 text-[#4D6452]">
                          🔬 {project.tags[0] || "Teknologi Informasi"}
                        </span>
                        <span
                          className={`text-[10px] font-semibold px-2.5 py-0.5 rounded-full border ${
                            isClosed
                              ? "bg-slate-100 text-slate-600 border-slate-200"
                              : "bg-emerald-50 text-emerald-700 border-emerald-200"
                          }`}
                        >
                          {isClosed ? "Ditutup" : `Aktif (${acceptedCount}/${project.maxApplicants})`}
                        </span>
                      </div>

                      <CardTitle className="text-base font-bold text-slate-900 group-hover:text-[#5F7A65] transition-colors leading-snug">
                        {project.title}
                      </CardTitle>

                      <CardDescription className="text-xs text-slate-500 line-clamp-2">
                        {project.description}
                      </CardDescription>
                    </CardHeader>

                    <CardContent className="space-y-3 text-xs text-slate-600 pb-4">
                      <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 flex justify-between items-center">
                        <span className="text-slate-500 font-medium">Pelamar Masuk:</span>
                        <div className="flex items-center gap-1.5 font-bold text-slate-800">
                          <Users className="w-3.5 h-3.5 text-[#5F7A65]" />
                          {project.applications.length} Mahasiswa
                          {pendingCount > 0 && (
                            <span className="ml-1 text-[10px] font-semibold px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">
                              {pendingCount} Baru
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="space-y-1.5 pt-1">
                        <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                          Skill Syarat
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {project.requirements.map((req, idx) => (
                            <span
                              key={idx}
                              className="text-[10px] font-medium bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md"
                            >
                              {req}
                            </span>
                          ))}
                        </div>
                      </div>
                    </CardContent>

                    <CardFooter className="pt-3 border-t border-slate-100 bg-slate-50/50 flex flex-col gap-2">
                      <Link href={`/lecturer/applicants?projectId=${project.id}`} className="w-full">
                        <Button className="w-full bg-[#5F7A65] hover:bg-[#4D6452] text-white text-xs font-medium rounded-lg gap-1.5 shadow-sm shadow-[#5F7A65]/20 cursor-pointer">
                          Seleksi Pelamar ({project.applications.length}) <ArrowUpRight className="w-3.5 h-3.5" />
                        </Button>
                      </Link>

                      <div className="grid grid-cols-3 gap-1.5 w-full">
                        <Link href={`/lecturer/create-research?editId=${project.id}`} className="w-full">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="w-full text-[11px] h-8 border-slate-200 text-slate-600 hover:text-[#5F7A65] gap-1 cursor-pointer"
                          >
                            <Pencil className="w-3 h-3" /> Edit
                          </Button>
                        </Link>

                        {/* <form action={toggleProjectStatusAction} className="w-full">
                          <input type="hidden" name="projectId" value={project.id} />
                          <input
                            type="hidden"
                            name="nextStatus"
                            value={isClosed ? "OPEN" : "CLOSED"}
                          />
                          <Button
                            type="submit"
                            variant="outline"
                            size="sm"
                            className="w-full text-[11px] h-8 border-slate-200 text-slate-600 hover:text-amber-700 gap-1 cursor-pointer"
                          >
                            {isClosed ? (
                              <>
                                <Unlock className="w-3 h-3" /> Buka
                              </>
                            ) : (
                              <>
                                <Lock className="w-3 h-3" /> Tutup
                              </>
                            )}
                          </Button>
                        </form> */}
                        <ToggleProjectStatusButton
                              projectId={project.id}
                              projectTitle={project.title}
                              isClosed={isClosed}
                              acceptedCount={acceptedCount}
                              totalApplicants={project.applications.length}
                              maxApplicants={project.maxApplicants}
                              toggleAction={toggleProjectStatusAction} 
                        />

                        <DeleteProjectButton
                          projectId={project.id}
                          projectTitle={project.title}
                          deleteAction={deleteProjectAction}
                        />
                      </div>
                    </CardFooter>
                  </Card>
                )
              })}
            </div>
          )}
        </section>
      </main>
    </>
  )
}