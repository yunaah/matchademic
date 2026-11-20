import React from "react"
import Link from "next/link"
import { redirect } from "next/navigation"
import { revalidatePath } from "next/cache"
import { db } from "@/lib/db"
import { getCurrentUser } from "@/lib/auth"
import { deduplicateSkills } from "@/lib/skills"
import { CategoryFieldSelect } from "@/components/CategoryFieldSelect"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ArrowLeft, BookOpen, Plus, Save } from "lucide-react"

export default async function CreateResearchPage({
  searchParams,
}: {
  searchParams: Promise<{ editId?: string }>
}) {
  const currentUser = await getCurrentUser()
  if (!currentUser || currentUser.role !== "LECTURER") {
    redirect("/login")
  }

  if (!currentUser.lecturerProfile?.isVerified) {
    redirect("/lecturer/pending-verification")
  }

  const { editId } = await searchParams
  const existingProject = editId
    ? await db.project.findFirst({
        where: { id: editId, authorId: currentUser.id, category: "RESEARCH" },
      })
    : null

  async function saveResearchAction(formData: FormData) {
    "use server"

    const user = await getCurrentUser()
    if (!user || user.role !== "LECTURER") redirect("/login")
    if (!user.lecturerProfile?.isVerified) redirect("/lecturer/pending-verification")

    const projectId = (formData.get("projectId") as string)?.trim()
    const title = (formData.get("title") as string)?.trim()
    const description = (formData.get("description") as string)?.trim()
    const categoryField = (formData.get("categoryField") as string)?.trim()
    const rawRequirements = (formData.get("requirements") as string) || ""
    const maxApplicants = Math.max(1, parseInt(formData.get("maxApplicants") as string) || 3)
    const openForBeginners = formData.get("openForBeginners") === "on"
    const categorySelect = (formData.get("categorySelect") as string)?.trim()
    const customCategory = (formData.get("customCategory") as string)?.trim()

    if (!title || !description) return

    const requirements = deduplicateSkills(
      rawRequirements
        .split(",")
        .map((req) => req.trim())
        .filter(Boolean)
    )

    const fieldCategory =
      categorySelect === "__CUSTOM__"
        ? customCategory || "Umum"
        : categorySelect || "Teknologi Informasi"

    const tags = [categoryField, ...requirements.slice(0, 3)].filter(Boolean)

    if (projectId) {
      await db.project.updateMany({
        where: { id: projectId, authorId: user.id },
        data: {
          title,
          description,
          tags,
          requirements,
          maxApplicants,
          openForBeginners,
        },
      })
    } else {
      await db.project.create({
        data: {
          title,
          description,
          category: "RESEARCH",
          tags,
          requirements,
          maxApplicants,
          openForBeginners,
          authorId: user.id,
        },
      })
    }

    revalidatePath("/lecturer/dashboard")
    revalidatePath("/student/research")
    revalidatePath("/student/dashboard")
    revalidatePath("/student/ai-matcher")

    redirect(`/lecturer/dashboard?action=${projectId ? "updated" : "created"}`)
  }

  const isEditMode = Boolean(existingProject)

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-6 w-full">
      <div>
        <Link
          href="/lecturer/dashboard"
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-[#5F7A65] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Kembali ke Dashboard
        </Link>
      </div>

      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
          <BookOpen className="w-6 h-6 text-[#5F7A65]" />
          {isEditMode ? "Edit Lowongan Riset" : "Buat Lowongan Riset Baru"}
        </h1>
        <p className="text-xs text-slate-500">
          Isi detail informasi penelitian dan kriteria asisten mahasiswa peneliti yang Anda butuhkan.
        </p>
      </div>

      <Card className="border-slate-200/90 shadow-sm bg-white rounded-xl overflow-hidden">
        <CardHeader className="bg-slate-50/50 border-b border-slate-100">
          <CardTitle className="text-base font-bold text-slate-900">
            {isEditMode ? "Perbarui Data Penelitian" : "Formulir Publikasi Riset"}
          </CardTitle>
          <CardDescription className="text-xs text-slate-500">
            Postingan riset Anda akan tampil langsung di halaman &ldquo;Daftar Riset&rdquo; dan &ldquo;AI Match Matcher&rdquo; mahasiswa.
          </CardDescription>
        </CardHeader>

        <CardContent className="p-6">
          <form action={saveResearchAction} className="space-y-6">
            {existingProject && (
              <input type="hidden" name="projectId" value={existingProject.id} />
            )}

            <div className="space-y-2">
              <label htmlFor="title" className="text-xs font-bold text-slate-700">
                Judul Penelitian <span className="text-rose-500">*</span>
              </label>
              <Input
                id="title"
                name="title"
                required
                defaultValue={existingProject?.title || ""}
                placeholder="Contoh: Pengembangan Model Computer Vision Klasifikasi Biji Fabaceae"
                className="text-xs border-slate-200 focus-visible:ring-[#5F7A65]"
              />
            </div>

            <CategoryFieldSelect
              defaultValue={existingProject?.tags[0] || "Teknologi Informasi"}
            />

            <div className="space-y-2">
              <label htmlFor="description" className="text-xs font-bold text-slate-700">
                Deskripsi &amp; Ruang Lingkup Penelitian <span className="text-rose-500">*</span>
              </label>
              <textarea
                id="description"
                name="description"
                required
                rows={4}
                defaultValue={existingProject?.description || ""}
                placeholder="Jelaskan secara ringkas tentang fokus penelitian, luaran yang diharapkan, serta tugas asisten yang dicari..."
                className="w-full p-3 text-xs border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-[#5F7A65] leading-relaxed text-slate-800"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="requirements" className="text-xs font-bold text-slate-700">
                Syarat Skill / Tools Dikuasai (Pisahkan dengan koma) <span className="text-rose-500">*</span>
              </label>
              <Input
                id="requirements"
                name="requirements"
                required
                defaultValue={existingProject?.requirements.join(", ") || ""}
                placeholder="Contoh: Python, OpenCV, PyTorch, Android Development"
                className="text-xs border-slate-200 focus-visible:ring-[#5F7A65]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
              <div className="space-y-2">
                <label htmlFor="maxApplicants" className="text-xs font-bold text-slate-700">
                  Kuota Asisten / Peneliti Dibutuhkan <span className="text-rose-500">*</span>
                </label>
                <Input
                  id="maxApplicants"
                  name="maxApplicants"
                  type="number"
                  min={1}
                  defaultValue={existingProject?.maxApplicants || 3}
                  required
                  className="text-xs border-slate-200 focus-visible:ring-[#5F7A65]"
                />
              </div>

              <label className="flex items-center gap-2.5 p-3 rounded-lg border border-slate-200 bg-slate-50/70 cursor-pointer mt-5">
                <input
                  type="checkbox"
                  name="openForBeginners"
                  defaultChecked={existingProject?.openForBeginners || false}
                  className="rounded border-slate-300 text-[#5F7A65] focus:ring-[#5F7A65]"
                />
                <span className="text-xs font-medium text-slate-700">
                  🌱 Terbuka untuk mahasiswa pemula (Pemula Friendly)
                </span>
              </label>
            </div>

            <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
              <Link href="/lecturer/dashboard">
                <Button type="button" variant="outline" className="text-xs border-slate-200 text-slate-600 cursor-pointer">
                  Batal
                </Button>
              </Link>
              <Button
                type="submit"
                className="bg-[#5F7A65] hover:bg-[#4D6452] text-white text-xs font-medium gap-1.5 shadow-sm shadow-[#5F7A65]/20 cursor-pointer"
              >
                {isEditMode ? (
                  <>
                    <Save className="w-4 h-4" /> Simpan Perubahan
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4" /> Publisir Lowongan Riset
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