import React from "react"
import Link from "next/link"
import { redirect } from "next/navigation"
import { db } from "@/lib/db"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ArrowLeft, BookOpen, Plus, Sparkles } from "lucide-react"

export default async function CreateResearchPage() {
  // Server Action untuk Handle Submit Form Posting Riset Baru
  async function createResearchAction(formData: FormData) {
    "use server"

    const title = formData.get("title") as string
    const description = formData.get("description") as string
    const categoryField = formData.get("categoryField") as string
    const rawRequirements = formData.get("requirements") as string
    const maxApplicants = parseInt(formData.get("maxApplicants") as string) || 3

    // Parse requirement skill dipisah koma (misal: "Python, OpenCV, PyTorch")
    const requirements = rawRequirements
      ? rawRequirements.split(",").map((req) => req.trim()).filter(Boolean)
      : []

    // Gabungkan Kategori Bidang ke dalam array tags
    const tags = [categoryField, ...requirements.slice(0, 3)]

    // Ambil Dosen yang sedang login
    const lecturer = await db.user.findFirst({
      where: { role: "LECTURER" },
    })

    if (!lecturer) {
      throw new Error("Data dosen tidak ditemukan.")
    }

    // Insert ke Database Prisma
    await db.project.create({
      data: {
        title,
        description,
        category: "RESEARCH",
        tags,
        requirements,
        maxApplicants,
        authorId: lecturer.id,
      },
    })

    // Redireksi kembali ke Dashboard Dosen setelah sukses
    redirect("/lecturer/dashboard")
  }

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-6 w-full">
      {/* TOMBOL KEMBALI */}
      <div>
        <Link
          href="/lecturer/dashboard"
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-[#5F7A65] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Kembali ke Dashboard
        </Link>
      </div>

      {/* HEADER */}
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
          <BookOpen className="w-6 h-6 text-[#5F7A65]" /> Buat Lowongan Riset Baru
        </h1>
        <p className="text-xs text-slate-500">
          Isi detail informasi penelitian dan kriteria asisten mahasiswa peneliti yang Anda butuhkan.
        </p>
      </div>

      {/* FORM CARD */}
      <Card className="border-slate-200/90 shadow-sm bg-white rounded-xl overflow-hidden">
        <CardHeader className="bg-slate-50/50 border-b border-slate-100">
          <CardTitle className="text-base font-bold text-slate-900">Formulir Publikasi Riset</CardTitle>
          <CardDescription className="text-xs text-slate-500">
            Postingan riset Anda akan tampil di halaman "Daftar Riset Akademik Dosen" mahasiswa.
          </CardDescription>
        </CardHeader>

        <CardContent className="p-6">
          <form action={createResearchAction} className="space-y-6">
            
            {/* JUDUL RISET */}
            <div className="space-y-2">
              <label htmlFor="title" className="text-xs font-bold text-slate-700">
                Judul Penelitian<span className="text-rose-500">*</span>
              </label>
              <Input
                id="title"
                name="title"
                required
                placeholder="Contoh: Pengembangan Model Computer Vision Klasifikasi Biji Fabaceae"
                className="text-xs border-slate-200 focus-visible:ring-[#5F7A65]"
              />
            </div>

            {/* KATEGORI BIDANG UTAMA */}
            <div className="space-y-2">
              <label htmlFor="categoryField" className="text-xs font-bold text-slate-700">
                Kategori Bidang Utama <span className="text-rose-500">*</span>
              </label>
              <select
                id="categoryField"
                name="categoryField"
                required
                className="w-full h-9 px-3 rounded-md text-xs border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-[#5F7A65] text-slate-800"
              >
                <option value="Teknologi Informasi">Teknologi Informasi</option>
                <option value="Administrasi Bisnis">Administrasi Bisnis</option>
                <option value="Agrikultur & Pangan">Agrikultur & Pangan</option>
                <option value="Marketing & Bisnis">Marketing & Bisnis</option>
                <option value="Desain & Kreatif">Desain & Kreatif</option>
              </select>
            </div>

            {/* DESKRIPSI RISET (Menggunakan Tag HTML textarea standar agar bebas error import) */}
            <div className="space-y-2">
              <label htmlFor="description" className="text-xs font-bold text-slate-700">
                Deskripsi & Ruang Lingkup Penelitian <span className="text-rose-500">*</span>
              </label>
              <textarea
                id="description"
                name="description"
                required
                rows={4}
                placeholder="Jelaskan secara ringkas tentang fokus penelitian, luaran yang diharapkan, serta tugas asisten yang dicari..."
                className="w-full p-3 text-xs border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-[#5F7A65] leading-relaxed text-slate-800"
              />
            </div>

            {/* REQUIREMENT SKILL */}
            <div className="space-y-2">
              <label htmlFor="requirements" className="text-xs font-bold text-slate-700">
                Syarat Skill / Tools Dikuasai (Pisahkan dengan koma) <span className="text-rose-500">*</span>
              </label>
              <Input
                id="requirements"
                name="requirements"
                required
                placeholder="Contoh: Python, OpenCV, PyTorch, Android Development"
                className="text-xs border-slate-200 focus-visible:ring-[#5F7A65]"
              />
            </div>

            {/* KUOTA ASISTEN */}
            <div className="space-y-2 w-full sm:w-1/2">
              <label htmlFor="maxApplicants" className="text-xs font-bold text-slate-700">
                Kuota Asisten / Peneliti Yang Dibutuhkan <span className="text-rose-500">*</span>
              </label>
              <Input
                id="maxApplicants"
                name="maxApplicants"
                type="number"
                min={1}
                defaultValue={3}
                required
                className="text-xs border-slate-200 focus-visible:ring-[#5F7A65]"
              />
            </div>

            {/* TOMBOL SUBMIT */}
            <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
              <Link href="/lecturer/dashboard">
                <Button type="button" variant="outline" className="text-xs border-slate-200 text-slate-600">
                  Batal
                </Button>
              </Link>
              <Button type="submit" className="bg-[#5F7A65] hover:bg-[#4D6452] text-white text-xs font-medium gap-1.5 shadow-sm shadow-[#5F7A65]/20">
                <Plus className="w-4 h-4" /> Publisir Lowongan Riset
              </Button>
            </div>

          </form>
        </CardContent>
      </Card>
    </div>
  )
}