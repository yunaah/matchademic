import React from "react"
import Link from "next/link"
import { redirect } from "next/navigation"
import { revalidatePath } from "next/cache"
import { db } from "@/lib/db"
import { getCurrentUser } from "@/lib/auth"
import { deduplicateSkills } from "@/lib/skills"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ArrowLeft, Trophy, Save, PlusCircle } from "lucide-react"

const COMPETITION_CATEGORIES = [
  "UI/UX & Product Design",
  "Web & Mobile Development",
  "Data Science & AI",
  "Business Plan & Case",
  "Hackathon & Inovasi Digital",
  "PKM & Karya Tulis Ilmiah",
]

export default async function CreateOrEditTeamPage({
  searchParams,
}: {
  searchParams: Promise<{ editId?: string }>
}) {
  const currentUser = await getCurrentUser()
  if (!currentUser || currentUser.role !== "STUDENT") {
    redirect("/login")
  }

  const { editId } = await searchParams
  const existingProject = editId
    ? await db.project.findFirst({
        where: {
          id: editId,
          authorId: currentUser.id,
          category: "COMPETITION",
        },
        include: {
          applications: {
            where: { status: "ACCEPTED" },
          },
        },
      })
    : null

  async function saveTeamAction(formData: FormData) {
    "use server"

    const user = await getCurrentUser()
    if (!user || user.role !== "STUDENT") redirect("/login")

    const projectId = (formData.get("projectId") as string)?.trim() || null
    const title = (formData.get("title") as string)?.trim()
    const categorySelect = (formData.get("categorySelect") as string)?.trim()
    const customCategory = (formData.get("customCategory") as string)?.trim()
    const description = (formData.get("description") as string)?.trim()
    const rawRequirements = (formData.get("requirements") as string) || ""
    const maxApplicants = Math.max(1, Number(formData.get("maxApplicants")) || 3)
    const openForBeginners = formData.get("openForBeginners") === "on"

    if (!title || !description) return

    const branchTag =
      categorySelect === "__CUSTOM__"
        ? customCategory || "Kompetisi Umum"
        : categorySelect || "UI/UX & Product Design"

    const requirements = deduplicateSkills(
      rawRequirements
        .split(",")
        .map((r) => r.trim())
        .filter(Boolean)
    )

    if (projectId) {
      const target = await db.project.findFirst({
        where: { id: projectId, authorId: user.id, category: "COMPETITION" },
        include: {
          applications: { where: { status: "ACCEPTED" } },
        },
      })
      if (!target) return

      // Jika kuota ditambah melebihi anggota yang sudah diterima, buka kembali otomatis jika tadinya CLOSED
      const shouldReopen =
        target.status === "CLOSED" && maxApplicants > target.applications.length

      await db.project.update({
        where: { id: projectId },
        data: {
          title,
          description,
          tags: [branchTag],
          requirements,
          maxApplicants,
          openForBeginners,
          ...(shouldReopen ? { status: "OPEN" } : {}),
        },
      })
    } else {
      await db.project.create({
        data: {
          authorId: user.id,
          category: "COMPETITION",
          title,
          description,
          tags: [branchTag],
          requirements,
          maxApplicants,
          openForBeginners,
          status: "OPEN",
        },
      })
    }

    revalidatePath("/student/talents")
    revalidatePath("/student/competitions")
    revalidatePath("/student/dashboard")
    revalidatePath("/student/ai-matcher")

    redirect(`/student/talents?action=${projectId ? "updated" : "created"}`)
  }

  const currentTag = existingProject?.tags[0] || "UI/UX & Product Design"
  const isPresetTag = COMPETITION_CATEGORIES.includes(currentTag)

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-6 w-full">
      <Link
        href="/student/talents"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-[#5F7A65] transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Seleksi Talenta
      </Link>

      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
          <Trophy className="w-6 h-6 text-[#5F7A65]" />
          {existingProject ? "Edit Lowongan Tim Lomba" : "Buat Lowongan Tim Lomba Baru"}
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          {existingProject
            ? "Perbarui detail kebutuhan peran, cabang kompetisi, atau kuota anggota tim kamu."
            : "Rekrut rekan satu tim berdasarkan keahlian spesifik untuk mengikuti kompetisi atau PKM."}
        </p>
      </div>

      <Card className="border-slate-200/90 shadow-sm bg-white rounded-2xl overflow-hidden">
        <CardHeader className="bg-slate-50/50 border-b border-slate-100">
          <CardTitle className="text-base font-bold text-slate-900">
            Detail Kompetisi &amp; Kebutuhan Anggota
          </CardTitle>
          <CardDescription className="text-xs text-slate-500">
            Informasi ini akan tampil di halaman Daftar Lomba dan direkomendasikan otomatis oleh AI Matcher.
          </CardDescription>
        </CardHeader>

        <CardContent className="p-6">
          <form action={saveTeamAction} className="space-y-5">
            {existingProject && (
              <input type="hidden" name="projectId" value={existingProject.id} />
            )}

            <div className="space-y-1.5">
              <label htmlFor="title" className="text-xs font-bold text-slate-700">
                Nama Lomba / Judul Proyek Tim <span className="text-rose-500">*</span>
              </label>
              <Input
                id="title"
                name="title"
                required
                defaultValue={existingProject?.title || ""}
                placeholder="Contoh: Tim GEMASTIK Divisi UX Design — Aplikasi Edukasi Inklusif"
                className="text-xs border-slate-200 focus-visible:ring-[#5F7A65]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="categorySelect" className="text-xs font-bold text-slate-700">
                  Cabang Lomba / Bidang <span className="text-rose-500">*</span>
                </label>
                <select
                  id="categorySelect"
                  name="categorySelect"
                  defaultValue={isPresetTag ? currentTag : "__CUSTOM__"}
                  className="w-full h-9 px-3 text-xs bg-white border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-[#5F7A65] text-slate-800"
                >
                  {COMPETITION_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                  <option value="__CUSTOM__">+ Lainnya (Isi Cabang di Kolom Sebelah)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="customCategory" className="text-xs font-bold text-slate-700">
                  Cabang Kustom (Jika Pilih &ldquo;Lainnya&rdquo;)
                </label>
                <Input
                  id="customCategory"
                  name="customCategory"
                  defaultValue={isPresetTag ? "" : currentTag}
                  placeholder="Contoh: Competitive Programming / IoT"
                  className="text-xs border-slate-200 focus-visible:ring-[#5F7A65]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="description" className="text-xs font-bold text-slate-700">
                Deskripsi Lomba &amp; Peran yang Dicari <span className="text-rose-500">*</span>
              </label>
              <textarea
                id="description"
                name="description"
                required
                rows={4}
                defaultValue={existingProject?.description || ""}
                placeholder="Jelaskan timeline lomba, ide singkat proyek, serta peran anggota yang sedang kamu cari (misal: Hipster / Hustler / Hacker)..."
                className="w-full p-3 text-xs border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-[#5F7A65] leading-relaxed text-slate-800"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="requirements" className="text-xs font-bold text-slate-700">
                Syarat Skill / Tools (Pisahkan dengan koma) <span className="text-rose-500">*</span>
              </label>
              <Input
                id="requirements"
                name="requirements"
                required
                defaultValue={existingProject?.requirements.join(", ") || ""}
                placeholder="Contoh: Figma, UI/UX Research, Next.js, Pitching"
                className="text-xs border-slate-200 focus-visible:ring-[#5F7A65]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center pt-1">
              <div className="space-y-1.5">
                <label htmlFor="maxApplicants" className="text-xs font-bold text-slate-700">
                  Jumlah Anggota yang Dicari <span className="text-rose-500">*</span>
                </label>
                <Input
                  id="maxApplicants"
                  name="maxApplicants"
                  type="number"
                  min={1}
                  max={10}
                  required
                  defaultValue={existingProject?.maxApplicants ?? 2}
                  className="text-xs border-slate-200 focus-visible:ring-[#5F7A65]"
                />
              </div>

              <label className="flex items-center gap-2.5 text-xs text-slate-700 font-medium pt-4 cursor-pointer">
                <input
                  type="checkbox"
                  name="openForBeginners"
                  defaultChecked={existingProject?.openForBeginners ?? true}
                  className="rounded border-slate-300 text-[#5F7A65] focus:ring-[#5F7A65]"
                />
                🌱 Terbuka untuk pemula lomba (Pemula Friendly)
              </label>
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2.5">
              <Link href="/student/talents">
                <Button
                  type="button"
                  variant="outline"
                  className="text-xs border-slate-200 text-slate-600 rounded-lg cursor-pointer"
                >
                  Batal
                </Button>
              </Link>
              <Button
                type="submit"
                className="bg-[#5F7A65] hover:bg-[#4D6452] text-white text-xs font-medium gap-1.5 shadow-sm shadow-[#5F7A65]/20 rounded-lg cursor-pointer"
              >
                {existingProject ? (
                  <>
                    <Save className="w-4 h-4" /> Simpan Perubahan
                  </>
                ) : (
                  <>
                    <PlusCircle className="w-4 h-4" /> Publikasikan Lowongan Tim
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}