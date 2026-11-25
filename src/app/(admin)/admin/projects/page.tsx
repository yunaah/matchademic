import React from "react"
import { redirect } from "next/navigation"
import { db } from "@/lib/db"
import { getCurrentUser } from "@/lib/auth"
import { AdminToast } from "@/components/AdminFeedback"
import { AdminProjectsClient } from "@/components/AdminProjectsClient"
import { FolderKanban } from "lucide-react"

export default async function AdminProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ action?: string }>
}) {
  const currentUser = await getCurrentUser()
  if (!currentUser || currentUser.role !== "ADMIN") {
    redirect("/login")
  }

  const { action } = await searchParams

  const projects = await db.project.findMany({
    include: {
      author: { select: { fullName: true } },
      applications: { select: { id: true } },
    },
    orderBy: { createdAt: "desc" },
  })

  const serialized = projects.map((p) => ({
    id: p.id,
    title: p.title,
    description: p.description,
    category: p.category,
    status: p.status,
    maxApplicants: p.maxApplicants,
    applicationsCount: p.applications.length,
    authorName: p.author.fullName,
  }))

  return (
    <>
      <AdminToast action={action} />

      <div className="p-8 max-w-6xl mx-auto space-y-6 w-full">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <FolderKanban className="w-6 h-6 text-[#5F7A65]" /> Moderasi Proyek Riset &amp; Lomba
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Klik <strong>Inspeksi Detail</strong> untuk membaca deskripsi proyek dan pelamar sebelum melakukan moderasi.
          </p>
        </div>

        <AdminProjectsClient projects={serialized} />
      </div>
    </>
  )
}