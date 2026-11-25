import React from "react"
import { redirect } from "next/navigation"
import { revalidatePath } from "next/cache"
import { db } from "@/lib/db"
import { getCurrentUser } from "@/lib/auth"
import { AdminToast } from "@/components/AdminFeedback"
import { AdminUsersClient } from "@/components/AdminUsersClient"
import { Users } from "lucide-react"

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ action?: string }>
}) {
  const currentUser = await getCurrentUser()
  if (!currentUser || currentUser.role !== "ADMIN") {
    redirect("/login")
  }

  const { action } = await searchParams

    async function changeUserRoleAction(formData: FormData) {
        "use server"
        const admin = await getCurrentUser()
        if (!admin || admin.role !== "ADMIN") redirect("/login")

        const userId = formData.get("userId") as string
        const newRole = formData.get("newRole") as "STUDENT" | "LECTURER" | "ADMIN"
        if (!userId || !["STUDENT", "LECTURER", "ADMIN"].includes(newRole)) return
        if (userId === admin.id) return

        const updatedUser = await db.user.update({
        where: { id: userId },
        data: { role: newRole },
        })

        if (newRole === "LECTURER") {
        await db.lecturerProfile.upsert({
            where: { userId },
            update: {
            department: updatedUser.department ?? undefined,
            institution: updatedUser.institution,
            },
            create: {
            userId,
            isVerified: false,
            department: updatedUser.department,
            institution: updatedUser.institution,
            },
        })
        } else if (newRole === "STUDENT") {
        await db.studentProfile.upsert({
            where: { userId },
            update: {},
            create: { userId },
        })
        }

        revalidatePath("/admin/users")
        revalidatePath("/admin/dashboard")
        revalidatePath("/admin/lecturers")
        redirect("/admin/users?action=role_updated")
    }

    async function deleteUserAction(formData: FormData) {
        "use server"
        const admin = await getCurrentUser()
        if (!admin || admin.role !== "ADMIN") redirect("/login")

        const userId = formData.get("userId") as string
        if (!userId || userId === admin.id) return

        await db.user.delete({
        where: { id: userId },
        })

        revalidatePath("/admin/users")
        revalidatePath("/admin/dashboard")
        revalidatePath("/admin/lecturers")
        revalidatePath("/admin/projects")
        redirect("/admin/users?action=deleted_user")
    }

  const users = await db.user.findMany({
    include: {
      studentProfile: true,
    },
    orderBy: { createdAt: "desc" },
  })

  const serialized = users.map((u) => ({
    id: u.id,
    fullName: u.fullName,
    email: u.email,
    role: u.role,
    department: u.department,
    nim: u.studentProfile?.nim ?? null,
    gpa: u.studentProfile?.gpa ?? null,
    hasResume: Boolean(u.studentProfile?.resumeUrl),
  }))

  return (
    <>
      <AdminToast action={action} />

      <div className="p-8 max-w-6xl mx-auto space-y-6 w-full">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Users className="w-6 h-6 text-[#5F7A65]" /> Direktori &amp; Manajemen Pengguna
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Kelola seluruh akun Mahasiswa, Dosen, dan Admin yang terdaftar di platform MatchAdemic.
          </p>
        </div>

        <AdminUsersClient
          users={serialized}
          currentAdminId={currentUser.id}
          changeRoleAction={changeUserRoleAction}
          deleteUserAction={deleteUserAction}
        />
      </div>
    </>
  )
}