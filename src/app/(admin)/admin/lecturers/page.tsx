import React from "react"
import { redirect } from "next/navigation"
import { db } from "@/lib/db"
import { getCurrentUser } from "@/lib/auth"
import { AdminToast } from "@/components/AdminFeedback"
import { AdminLecturersClient } from "@/components/AdminLecturersClient"
import { UserCheck } from "lucide-react"

export default async function AdminLecturersPage({
  searchParams,
}: {
  searchParams: Promise<{ action?: string }>
}) {
  const currentUser = await getCurrentUser()
  if (!currentUser || currentUser.role !== "ADMIN") {
    redirect("/login")
  }

  const { action } = await searchParams

  const lecturers = await db.lecturerProfile.findMany({
    include: {
      user: {
        include: {
          postedProjects: { select: { id: true } },
        },
      },
    },
    orderBy: [{ isVerified: "asc" }, { user: { createdAt: "desc" } }],
  })

const serialized = lecturers.map((l) => ({
    id: l.id,
    nip: l.nip,
    department: l.department,
    institution: l.institution,
    isVerified: l.isVerified,
    user: {
      fullName: l.user.fullName,
      email: l.user.email,
      department: l.user.department,
      institution: l.user.institution || "",
      postedProjectsCount: l.user.postedProjects.length,
    },
  }))

  return (
    <>
      <AdminToast action={action} />

      <div className="p-8 max-w-6xl mx-auto space-y-6 w-full">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <UserCheck className="w-6 h-6 text-[#5F7A65]" /> Verifikasi &amp; Direktori Dosen
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Klik <strong>Lihat Detail &amp; Verifikasi</strong> untuk memeriksa kredensial dosen sebelum memberikan izin publikasi riset.
          </p>
        </div>

        <AdminLecturersClient lecturers={serialized} />
      </div>
    </>
  )
}