"use client"

import React, { useState } from "react"
import { Input } from "@/components/ui/input"

export const DEFAULT_RESEARCH_CATEGORIES = [
  "Teknologi Informasi",
  "Kecerdasan Buatan & Data",
  "Sistem Informasi & UI/UX",
  "Jaringan & Keamanan Siber",
  "Agrikultur & Pangan",
  "Bisnis & Manajemen",
]

const CUSTOM_OPTION_VALUE = "__CUSTOM__"

export function CategoryFieldSelect({
  defaultValue = "Teknologi Informasi",
}: {
  defaultValue?: string
}) {
  const isPreset = DEFAULT_RESEARCH_CATEGORIES.includes(defaultValue)

  const [selectedOption, setSelectedOption] = useState<string>(
    isPreset ? defaultValue : CUSTOM_OPTION_VALUE
  )
  const [customValue, setCustomValue] = useState<string>(
    isPreset ? "" : defaultValue
  )

  const isCustomMode = selectedOption === CUSTOM_OPTION_VALUE

  return (
    <div className="space-y-2.5">
      <label htmlFor="categorySelect" className="text-xs font-bold text-slate-700">
        Kategori Bidang Utama <span className="text-rose-500">*</span>
      </label>

      <select
        id="categorySelect"
        name="categorySelect"
        value={selectedOption}
        onChange={(e) => setSelectedOption(e.target.value)}
        className="w-full h-9 px-3 text-xs bg-white border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-[#5F7A65] text-slate-800"
      >
        {DEFAULT_RESEARCH_CATEGORIES.map((cat) => (
          <option key={cat} value={cat}>
            {cat}
          </option>
        ))}
        <option value={CUSTOM_OPTION_VALUE}>
          + Tambah Kategori Lainnya...
        </option>
      </select>

      {isCustomMode && (
        <div className="pt-0.5 animate-in fade-in slide-in-from-top-1 duration-150">
          <Input
            id="customCategory"
            name="customCategory"
            required
            value={customValue}
            onChange={(e) => setCustomValue(e.target.value)}
            placeholder="Ketik nama bidang utama penelitian, misal: Bioinformatika & Botani"
            className="text-xs border-slate-200 focus-visible:ring-[#5F7A65] bg-slate-50/60"
          />
          <p className="text-[11px] text-slate-400 mt-1">
            Bidang kustom ini akan tampil sebagai badge kategori utama pada kartu lowongan riset Anda.
          </p>
        </div>
      )}
    </div>
  )
}