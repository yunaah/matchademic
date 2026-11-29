import React from "react"
import { redirect } from "next/navigation"
import { Sidebar } from "@/components/sidebar" // sesuaikan path import Sidebar kamu
import { getCurrentUser } from "@/lib/auth"

export default async function StudentLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const user = await getCurrentUser()

  if (!user) {
    redirect("/login")
  }

  return (
    <div className="flex min-h-screen bg-slate-50/50">
      <Sidebar
        user={{
          fullName: user.fullName,
          department: user.department,
          institution: user.institution || "",
        }}
      />
      <main className="flex-1 overflow-y-auto">{children}</main>
    </div>
  )
}