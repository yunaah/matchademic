import React from "react"
import { redirect } from "next/navigation"
import { getCurrentUser } from "@/lib/auth"
import { LecturerSidebar } from "@/components/lecturerSidebar"

export default async function LecturerLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const user = await getCurrentUser()
  if (!user || user.role !== "LECTURER") {
    redirect("/login")
  }

  return (
    <div className="min-h-screen flex bg-[#F8FAFC]">
      <LecturerSidebar
        lecturer={{
          fullName: user.fullName,
          department: user.department,
          institution: user.institution,
        }}
      />
      <div className="flex-1 flex flex-col min-w-0">{children}</div>
    </div>
  )
}