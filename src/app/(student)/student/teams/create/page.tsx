import React from "react"
import Link from "next/link"
import { redirect } from "next/navigation"
import { revalidatePath } from "next/cache"
import { db } from "@/lib/db"
import { getCurrentUser } from "@/lib/auth"
import { CreateCompetitionForm } from "@/components/CreateCompetitionForm"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Trophy, ArrowLeft, Sparkles } from "lucide-react"

export default async function CreateCompetitionTeamPage() {
  const user = await getCurrentUser()
  if (!user || user.role !== "STUDENT") {
    redirect("/login")
  }

  async function createTeamAction(formData: FormData) {
    "use server"

    const currentUser = await getCurrentUser()
    if (!currentUser) redirect("/login")

    const title = (formData.get("title") as string)?.trim()
    const description = (formData.get("description") as string)?.trim()
    const categoryTag = (formData.get("categoryTag") as string)?.trim() || "Business Plan & Pitching"
    const maxApplicants = parseInt((formData.get("maxApplicants") as string) || "3", 10)
    const requirementsRaw = (formData.get("requirements") as string) || ""
    const openForBeginners = formData.get("openForBeginners") === "on"

    if (!title || !description) return

    const requirements = requirementsRaw
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean)

    await db.project.create({
      data: {
        title,
        description,
        category: "COMPETITION",
        tags: [categoryTag],
        requirements: requirements.length > 0 ? requirements : ["Teamwork", "Riset Dasar"],
        maxApplicants: isNaN(maxApplicants) || maxApplicants < 1 ? 3 : maxApplicants,
        openForBeginners,
        status: "OPEN",
        authorId: currentUser.id,
      },
    })

    revalidatePath("/student/dashboard")
    revalidatePath("/student/competitions")
    redirect("/student/dashboard")
  }

  return (
    <div className="p-8 max-w-3xl mx-auto space-y-5 w-full">
      <div>
        <Link
          href="/student/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-[#5F7A65] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Kembali ke Dashboard
        </Link>
      </div>

      {/* py-0 gap-0 menghapus ruang putih bawaan Card di atas header hijau */}
      <Card className="border-slate-200/90 shadow-sm bg-white rounded-2xl overflow-hidden py-0 gap-0">
        <CardHeader className="bg-gradient-to-r from-[#2D3A2F] via-[#3E5041] to-[#5F7A65] text-white p-6">
          <div className="flex items-center gap-1.5 text-xs text-[#E1EADF] font-medium">
            <Sparkles className="w-3.5 h-3.5 text-[#A3BEA8]" /> Rekrutmen Anggota Tim
          </div>
          <CardTitle className="text-xl font-bold flex items-center gap-2 mt-1">
            <Trophy className="w-5 h-5 text-amber-300" /> Buat Tim Lomba Baru
          </CardTitle>
          <CardDescription className="text-slate-200 text-xs mt-1">
            Publikasikan rencana lombamu agar mahasiswa dengan keahlian yang cocok dapat melamar 1-klik.
          </CardDescription>
        </CardHeader>

        <CardContent className="p-6">
          <CreateCompetitionForm action={createTeamAction} />
        </CardContent>
      </Card>
    </div>
  )
}