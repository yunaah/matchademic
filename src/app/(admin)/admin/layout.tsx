import React from "react"
import { redirect } from "next/navigation"
import { db } from "@/lib/db"
import { getCurrentUser } from "@/lib/auth"
import { AdminSidebar } from "@/components/adminSidebar"

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const user = await getCurrentUser()

  if (!user) {
    redirect("/login")
  }

  if (user.role !== "ADMIN") {
    if (user.role === "LECTURER") redirect("/lecturer/dashboard")
    redirect("/student/dashboard")
  }

  const pendingLecturerCount = await db.lecturerProfile.count({
    where: { isVerified: false },
  })

  return (
    <div className="flex min-h-screen bg-[#FAF9F6]">
      <AdminSidebar
        userName={user.fullName}
        userRole={user.institution || "Admin Sistem"}
        pendingLecturerCount={pendingLecturerCount}
      />
      <main className="flex-1 flex flex-col min-w-0">{children}</main>
    </div>
  )
}