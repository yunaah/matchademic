import React from "react"
import Link from "next/link"
import { redirect, notFound } from "next/navigation"
import { revalidatePath } from "next/cache"
import { db } from "@/lib/db"
import { getCurrentUser } from "@/lib/auth"
import { AdminDeleteProjectButton } from "@/components/AdminFeedback"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  ArrowLeft,
  Microscope,
  Trophy,
  Users,
  User,
  Calendar,
} from "lucide-react"

export default async function AdminProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const currentUser = await getCurrentUser()
  if (!currentUser || currentUser.role !== "ADMIN") {
    redirect("/login")
  }

  const { id } = await params

  const project = await db.project.findUnique({
    where: { id },
    include: {
      author: true,
      applications: {
        include: { applicant: true },
        orderBy: { createdAt: "desc" },
      },
    },
  })

  if (!project) {
    notFound()
  }

  async function adminDeleteProjectAction(formData: FormData) {
    "use server"
    const user = await getCurrentUser()
    if (!user || user.role !== "ADMIN") redirect("/login")

    const projectId = formData.get("projectId") as string
    if (!projectId) return

    await db.project.delete({
      where: { id: projectId },
    })

    revalidatePath("/admin/dashboard")
    revalidatePath("/admin/projects")
    revalidatePath("/student/dashboard")
    revalidatePath("/student/competitions")
    revalidatePath("/student/research")
    revalidatePath("/lecturer/dashboard")

    redirect("/admin/projects?action=deleted_project")
  }

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-6 w-full">
      <Link
        href="/admin/projects"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-[#5F7A65] transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Daftar Proyek
      </Link>

      <Card className="border-slate-200/90 shadow-sm bg-white rounded-2xl overflow-hidden py-0 gap-0">
        <CardHeader className="bg-slate-50/70 border-b border-slate-100 p-6">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2 flex-wrap">
                {project.category === "RESEARCH" ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#7C9A82]/15 text-[#4D6452]">
                    <Microscope className="w-3.5 h-3.5" /> Riset Dosen
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200/60">
                    <Trophy className="w-3.5 h-3.5" /> Tim Lomba
                  </span>
                )}
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
                  Status: {project.status}
                </span>
              </div>

              <CardTitle className="text-xl font-bold text-slate-900">
                {project.title}
              </CardTitle>
              <CardDescription className="text-xs text-slate-500 flex flex-wrap items-center gap-4">
                <span className="flex items-center gap-1">
                  <User className="w-3.5 h-3.5" /> {project.author.fullName} ({project.author.email})
                </span>
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />{" "}
                  {new Date(project.createdAt).toLocaleDateString("id-ID", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </span>
              </CardDescription>
            </div>

            <div className="shrink-0">
              <AdminDeleteProjectButton
                projectId={project.id}
                projectTitle={project.title}
                deleteAction={adminDeleteProjectAction}
              />
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-6 space-y-5">
          <div className="space-y-1.5">
            <h4 className="text-xs font-bold text-slate-700">Deskripsi Lengkap</h4>
            <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line bg-slate-50 p-4 rounded-xl border border-slate-100">
              {project.description}
            </p>
          </div>

          {project.requirements.length > 0 && (
            <div className="space-y-1.5">
              <h4 className="text-xs font-bold text-slate-700">Syarat Keahlian</h4>
              <div className="flex flex-wrap gap-1.5">
                {project.requirements.map((req, i) => (
                  <span
                    key={i}
                    className="text-xs font-medium px-2.5 py-1 rounded-lg bg-[#7C9A82]/10 text-[#4D6452]"
                  >
                    {req}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-2 pt-2">
            <h4 className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-[#5F7A65]" /> Daftar Pelamar ({project.applications.length}/{project.maxApplicants})
            </h4>

            {project.applications.length === 0 ? (
              <p className="text-xs text-slate-400 italic">Belum ada pelamar pada proyek ini.</p>
            ) : (
              <div className="space-y-2">
                {project.applications.map((app) => (
                  <div
                    key={app.id}
                    className="p-3 rounded-xl border border-slate-200 flex items-center justify-between text-xs"
                  >
                    <div>
                      <p className="font-bold text-slate-900">{app.applicant.fullName}</p>
                      <p className="text-[11px] text-slate-500">{app.applicant.email}</p>
                    </div>
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
                      {app.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}