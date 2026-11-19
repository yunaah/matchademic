"use client"

import React, { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Users, Tag, CheckCircle2, RotateCcw } from "lucide-react"

const DEFAULT_CATEGORIES = [
  "Business Plan & Pitching",
  "Software / App Development",
  "UI/UX Design",
  "Data Science & AI",
  "Karya Tulis Ilmiah (KTI)",
  "Hackathon",
  "Cyber Security / CTF",
  "IoT & Robotika",
]

interface CreateCompetitionFormProps {
  action: (formData: FormData) => Promise<void>
}

export function CreateCompetitionForm({ action }: CreateCompetitionFormProps) {
  const [selectedCategory, setSelectedCategory] = useState(DEFAULT_CATEGORIES[0])
  const [isCustomCategory, setIsCustomCategory] = useState(false)
  const [customCategoryText, setCustomCategoryText] = useState("")

  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value
    if (val === "__CUSTOM__") {
      setIsCustomCategory(true)
      setCustomCategoryText("")
    } else {
      setIsCustomCategory(false)
      setSelectedCategory(val)
    }
  }

  const finalCategoryValue = isCustomCategory
    ? customCategoryText.trim() || "Umum"
    : selectedCategory

  return (
    <form action={action} className="space-y-5">
      {/* Nilai akhir kategori yang dikirim ke server */}
      <input type="hidden" name="categoryTag" value={finalCategoryValue} />

      <div className="space-y-2">
        <label htmlFor="title" className="text-xs font-bold text-slate-700">
          Nama Lomba / Judul Proyek Tim <span className="text-rose-500">*</span>
        </label>
        <Input
          id="title"
          name="title"
          required
          placeholder="Contoh: Tim GEMASTIK 2026 - Divisi Pengembangan Perangkat Lunak"
          className="text-xs border-slate-200 focus-visible:ring-[#5F7A65]"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label htmlFor="categorySelect" className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
            <Tag className="w-3.5 h-3.5 text-[#5F7A65]" /> Kategori Lomba <span className="text-rose-500">*</span>
          </label>

          {!isCustomCategory ? (
            <select
              id="categorySelect"
              value={selectedCategory}
              onChange={handleSelectChange}
              className="w-full h-9 px-3 rounded-md border border-slate-200 bg-white text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#5F7A65] cursor-pointer"
            >
              {DEFAULT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
              <option value="__CUSTOM__" className="font-semibold text-[#5F7A65]">
                + Tambah Kategori Lainnya...
              </option>
            </select>
          ) : (
            <div className="flex items-center gap-1.5">
              <Input
                type="text"
                value={customCategoryText}
                onChange={(e) => setCustomCategoryText(e.target.value)}
                placeholder="Ketik nama kategori baru..."
                required
                autoFocus
                className="text-xs h-9 border-[#5F7A65] focus-visible:ring-[#5F7A65]"
              />
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() => {
                  setIsCustomCategory(false)
                  setSelectedCategory(DEFAULT_CATEGORIES[0])
                }}
                title="Kembali ke pilihan daftar"
                className="h-9 w-9 shrink-0 border-slate-200 text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </Button>
            </div>
          )}
        </div>

        <div className="space-y-2">
          <label htmlFor="maxApplicants" className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5 text-[#5F7A65]" /> Kuota Anggota Dicari <span className="text-rose-500">*</span>
          </label>
          <Input
            id="maxApplicants"
            name="maxApplicants"
            type="number"
            min={1}
            max={10}
            defaultValue={2}
            required
            className="text-xs h-9 border-slate-200 focus-visible:ring-[#5F7A65]"
          />
        </div>
      </div>

      <div className="space-y-2">
        <label htmlFor="description" className="text-xs font-bold text-slate-700">
          Deskripsi Ide & Target Lomba <span className="text-rose-500">*</span>
        </label>
        <textarea
          id="description"
          name="description"
          rows={4}
          required
          placeholder="Jelaskan gambaran singkat ide lomba, timeline pendaftaran, dan pembagian peran yang diharapkan..."
          className="w-full p-3 text-xs border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-[#5F7A65] leading-relaxed text-slate-800"
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="requirements" className="text-xs font-bold text-slate-700">
          Peran & Skill yang Dicari (pisahkan dengan koma) <span className="text-rose-500">*</span>
        </label>
        <Input
          id="requirements"
          name="requirements"
          required
          placeholder="Contoh: UI/UX Designer, Frontend Next.js, Pitch Deck, Financial Modeling"
          className="text-xs border-slate-200 focus-visible:ring-[#5F7A65]"
        />
      </div>

      <label className="flex items-center gap-3 p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200/80 cursor-pointer">
        <input
          type="checkbox"
          name="openForBeginners"
          defaultChecked
          className="w-4 h-4 accent-[#5F7A65] rounded"
        />
        <div>
          <p className="text-xs font-bold text-emerald-900">🌱 Pemula Friendly (Open for Beginners)</p>
          <p className="text-[11px] text-emerald-700">
            Centang jika terbuka untuk mahasiswa yang baru pertama kali mengikuti lomba.
          </p>
        </div>
      </label>

      <div className="pt-2 flex items-center justify-end gap-3">
        <Link href="/student/dashboard">
          <Button type="button" variant="outline" className="text-xs border-slate-200 cursor-pointer">
            Batal
          </Button>
        </Link>
        <Button
          type="submit"
          className="bg-[#5F7A65] hover:bg-[#4D6452] text-white text-xs font-semibold px-6 gap-1.5 shadow-sm shadow-[#5F7A65]/20 cursor-pointer"
        >
          <CheckCircle2 className="w-4 h-4" /> Publikasikan Tim Lomba
        </Button>
      </div>
    </form>
  )
}