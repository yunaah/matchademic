"use client"

import React, { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Save,
  UploadCloud,
  Award,
  FileText,
  X,
  Plus,
  Loader2,
  CheckCircle2,
  Sparkles,
  Check,
  AlertCircle,
} from "lucide-react"

function normalizeSkillKey(skill: string): string {
  return skill
    .toLowerCase()
    .trim()
    .replace(/[\.\-\_\s]+/g, "")
}

function deduplicateSkills(skills: string[]): string[] {
  const seen = new Set<string>()
  const unique: string[] = []

  for (const raw of skills) {
    const cleaned = raw.trim().replace(/\s+/g, " ")
    if (!cleaned) continue
    const key = normalizeSkillKey(cleaned)
    if (!seen.has(key)) {
      seen.add(key)
      unique.push(cleaned)
    }
  }

  return unique
}

interface StudentProfileFormProps {
  student: {
    id: string
    fullName: string
    email: string
    institution: string
    department: string | null
    bio: string | null
  }
  profile: {
    nim: string | null
    gpa: number | null
    parsedSkills: string[]
    resumeUrl: string | null
    parsedSummary?: string | null
    rawCvText?: string | null
  } | null
  action: (formData: FormData) => Promise<void>
}

interface AiExtractionResult {
  skills: string[]
  summary: string
  rawExperienceText: string
}

export function StudentProfileForm({ student, profile, action }: StudentProfileFormProps) {
  // Daftar skill resmi yang akan disimpan ke database (otomatis anti-duplikat)
  const [skills, setSkills] = useState<string[]>(() =>
    deduplicateSkills(profile?.parsedSkills || [])
  )
  const [skillInput, setSkillInput] = useState("")
  const [duplicateNotice, setDuplicateNotice] = useState<string | null>(null)

  // State file CV
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [removeExistingCv, setRemoveExistingCv] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // State AI Extraction & Staging Approval
  const [isParsingAi, setIsParsingAi] = useState(false)
  const [aiError, setAiError] = useState<string | null>(null)
  const [aiDraft, setAiDraft] = useState<AiExtractionResult | null>(null)
  const [approvedSummary, setApprovedSummary] = useState<string>(profile?.parsedSummary || "")
  const [approvedRawText, setApprovedRawText] = useState<string>(profile?.rawCvText || "")

  const [isSubmitting, setIsSubmitting] = useState(false)

  const isSkillAlreadyExists = (candidate: string, list: string[] = skills) => {
    const key = normalizeSkillKey(candidate)
    return list.some((s) => normalizeSkillKey(s) === key)
  }

  const handleAddSkill = (newSkill?: string) => {
    const target = (newSkill ?? skillInput).trim().replace(/\s+/g, " ")
    if (!target) return

    if (isSkillAlreadyExists(target)) {
      if (!newSkill) {
        setDuplicateNotice(`"${target}" sudah terdaftar dalam keahlian Anda.`)
        setSkillInput("")
      }
      return
    }

    setSkills((prev) => [...prev, target])
    setDuplicateNotice(null)
    if (!newSkill) setSkillInput("")
  }

  const handleSkillKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault()
      handleAddSkill()
    }
  }

  const handleRemoveSkill = (skillToRemove: string) => {
    setSkills((prev) => prev.filter((s) => s !== skillToRemove))
    setDuplicateNotice(null)
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null
    setSelectedFile(file)
    setAiDraft(null)
    setAiError(null)
    if (file) {
      setRemoveExistingCv(false)
    }
  }

  const handleClearSelectedFile = () => {
    setSelectedFile(null)
    setAiDraft(null)
    setAiError(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  const handleRemoveExistingCv = () => {
    setRemoveExistingCv(true)
    setApprovedSummary("")
    setApprovedRawText("")
    handleClearSelectedFile()
  }

  // Jalankan ekstraksi AI langsung dari browser ke /api/parse-cv
  const handleExtractWithAi = async () => {
    if (!selectedFile) return

    setIsParsingAi(true)
    setAiError(null)
    setAiDraft(null)

    try {
      const formData = new FormData()
      formData.append("file", selectedFile)

      const res = await fetch("/api/parse-cv", {
        method: "POST",
        body: formData,
      })

      const data = await res.json()
      if (!res.ok) {
        setAiError(data.error || "Gagal membaca CV dengan AI.")
        return
      }

      setAiDraft({
        skills: deduplicateSkills(data.skills || []),
        summary: data.summary || "",
        rawExperienceText: data.rawExperienceText || "",
      })
    } catch {
      setAiError("Terjadi kesalahan jaringan saat menghubungi layanan AI.")
    } finally {
      setIsParsingAi(false)
    }
  }

  // Approve satu skill dari kotak AI Draft
  const handleApproveSingleSkill = (skill: string) => {
    handleAddSkill(skill)
    if (aiDraft) {
      const targetKey = normalizeSkillKey(skill)
      setAiDraft({
        ...aiDraft,
        skills: aiDraft.skills.filter((s) => normalizeSkillKey(s) !== targetKey),
      })
    }
  }

  // Approve semua hasil bacaan AI (Skill + Ringkasan) tanpa duplikat
  const handleApproveAllAi = () => {
    if (!aiDraft) return
    setSkills((prev) => deduplicateSkills([...prev, ...aiDraft.skills]))
    if (aiDraft.summary) setApprovedSummary(aiDraft.summary)
    if (aiDraft.rawExperienceText) setApprovedRawText(aiDraft.rawExperienceText)
    setAiDraft(null)
  }

  return (
    <form
      action={async (formData) => {
        setIsSubmitting(true)
        try {
          await action(formData)
          setSelectedFile(null)
          if (fileInputRef.current) fileInputRef.current.value = ""
        } finally {
          setIsSubmitting(false)
        }
      }}
      className="space-y-6"
    >
      <input type="hidden" name="userId" value={student.id} />
      <input type="hidden" name="skillsJson" value={JSON.stringify(skills)} />
      <input type="hidden" name="removeExistingCv" value={removeExistingCv ? "true" : "false"} />
      <input type="hidden" name="approvedSummary" value={approvedSummary} />
      <input type="hidden" name="approvedRawText" value={approvedRawText} />

      {/* DATA AKADEMIK */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label htmlFor="fullName" className="text-xs font-bold text-slate-700">
            Nama Lengkap <span className="text-rose-500">*</span>
          </label>
          <Input
            id="fullName"
            name="fullName"
            defaultValue={student.fullName}
            required
            className="text-xs border-slate-200 focus-visible:ring-[#5F7A65]"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="email" className="text-xs font-bold text-slate-700">
            Email <span className="text-rose-500">*</span>
          </label>
          <Input
            id="email"
            name="email"
            type="email"
            defaultValue={student.email}
            required
            className="text-xs border-slate-200 focus-visible:ring-[#5F7A65]"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="institution" className="text-xs font-bold text-slate-700">
            Perguruan Tinggi <span className="text-rose-500">*</span>
          </label>
          <Input
            id="institution"
            name="institution"
            defaultValue={student.institution}
            required
            className="text-xs border-slate-200 focus-visible:ring-[#5F7A65]"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="department" className="text-xs font-bold text-slate-700">
            Program Studi / Jurusan <span className="text-rose-500">*</span>
          </label>
          <Input
            id="department"
            name="department"
            defaultValue={student.department || "Teknologi Informasi"}
            required
            className="text-xs border-slate-200 focus-visible:ring-[#5F7A65]"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="nim" className="text-xs font-bold text-slate-700">
            NIM <span className="text-rose-500">*</span>
          </label>
          <Input
            id="nim"
            name="nim"
            defaultValue={profile?.nim || ""}
            placeholder="Contoh: 231401000"
            required
            className="text-xs border-slate-200 focus-visible:ring-[#5F7A65]"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="gpa" className="text-xs font-bold text-slate-700">
            IPK Terakhir (Skala 4.00) <span className="text-rose-500">*</span>
          </label>
          <Input
            id="gpa"
            name="gpa"
            type="text"
            defaultValue={profile?.gpa ? String(profile.gpa) : ""}
            placeholder="Contoh: 3.85"
            required
            className="text-xs border-slate-200 focus-visible:ring-[#5F7A65]"
          />
        </div>
      </div>

      {/* BIO */}
      <div className="space-y-2">
        <label htmlFor="bio" className="text-xs font-bold text-slate-700">
          Bio &amp; Minat Riset / Lomba
        </label>
        <textarea
          id="bio"
          name="bio"
          rows={3}
          defaultValue={student.bio || ""}
          placeholder="Ceritakan secara singkat fokus keahlian atau topik riset yang Anda minati..."
          className="w-full p-3 text-xs border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-[#5F7A65] leading-relaxed text-slate-800"
        />
      </div>

      {/* UPLOAD CV PDF + EKSTRAKSI AI + APPROVAL */}
      <div className="p-4 rounded-xl bg-slate-50/80 border border-slate-200/80 space-y-3">
        <label htmlFor="cvFile" className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
          <UploadCloud className="w-4 h-4 text-[#5F7A65]" />
          Dokumen CV (PDF)
        </label>

        {/* File baru dipilih + Tombol X + Tombol Ekstrak AI */}
        {selectedFile && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-lg bg-white border border-[#5F7A65] text-xs text-slate-800 shadow-xs">
            <div className="flex items-center gap-2 min-w-0">
              <FileText className="w-4 h-4 text-[#5F7A65] shrink-0" />
              <span className="truncate font-semibold">{selectedFile.name}</span>
              <span className="text-[10px] text-slate-400 shrink-0">
                ({(selectedFile.size / 1024).toFixed(0)} KB)
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Button
                type="button"
                size="sm"
                disabled={isParsingAi}
                onClick={handleExtractWithAi}
                className="h-7 px-3 text-[11px] bg-[#5F7A65] hover:bg-[#4D6452] text-white gap-1.5 cursor-pointer"
              >
                {isParsingAi ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" /> AI Membaca CV...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" /> Ekstrak Skill via AI
                  </>
                )}
              </Button>

              <button
                type="button"
                onClick={handleClearSelectedFile}
                title="Hapus file yang dipilih"
                className="p-1.5 rounded-md bg-rose-50 text-rose-600 hover:bg-rose-100 transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* File lama tersimpan di database */}
        {!selectedFile && profile?.resumeUrl && !removeExistingCv && (
          <div className="flex items-center justify-between p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
            <div className="flex items-center gap-2 min-w-0">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span className="truncate font-medium">
                {profile.resumeUrl.split("/").pop()}
              </span>
            </div>
            <button
              type="button"
              onClick={handleRemoveExistingCv}
              title="Hapus CV tersimpan"
              className="p-1 rounded-md text-emerald-700 hover:bg-rose-100 hover:text-rose-600 transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <input
          ref={fileInputRef}
          id="cvFile"
          name="cvFile"
          type="file"
          accept=".pdf"
          onChange={handleFileChange}
          className="block w-full text-xs text-slate-600 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-[#5F7A65] file:text-white hover:file:bg-[#4D6452] file:cursor-pointer cursor-pointer border border-slate-200 rounded-lg bg-white p-1.5"
        />

        {/* PESAN ERROR JIKA API KEY BELUM DIPASANG / GAGAL */}
        {aiError && (
          <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{aiError}</span>
          </div>
        )}

        {/* KOTAK HASIL PEMBACAAN AI (MENUNGGU PERSETUJUAN USER) */}
        {aiDraft && (
          <div className="p-4 rounded-xl bg-white border-2 border-[#7C9A82]/60 shadow-sm space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
              <div>
                <h4 className="text-xs font-bold text-[#4D6452] flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-[#5F7A65]" />
                  Hasil Deteksi AI dari CV (Tinjau &amp; Setujui)
                </h4>
                <p className="text-[11px] text-slate-500">
                  Klik skill untuk menyetujui satuan, atau setujui semua sekaligus.
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <Button
                  type="button"
                  size="sm"
                  onClick={handleApproveAllAi}
                  className="h-7 px-3 text-[11px] bg-[#5F7A65] hover:bg-[#4D6452] text-white gap-1 cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" /> Setujui Semua
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => setAiDraft(null)}
                  className="h-7 px-2 text-[11px] text-slate-500 hover:text-rose-600 cursor-pointer"
                >
                  Abaikan
                </Button>
              </div>
            </div>

            {/* Ringkasan Terdeteksi */}
            {aiDraft.summary && (
              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100 text-[11px] text-slate-600 leading-relaxed">
                <strong className="text-slate-800 block mb-0.5">Ringkasan Profil Terdeteksi:</strong>
                {aiDraft.summary}
              </div>
            )}

            {/* Skill Terdeteksi */}
            <div className="space-y-1.5">
              <p className="text-[11px] font-semibold text-slate-700">
                Keahlian Ditemukan ({aiDraft.skills.length}):
              </p>
              <div className="flex flex-wrap gap-1.5">
                {aiDraft.skills.length > 0 ? (
                  aiDraft.skills.map((skill, idx) => {
                    const alreadyAdded = isSkillAlreadyExists(skill)
                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={alreadyAdded}
                        onClick={() => handleApproveSingleSkill(skill)}
                        className={`inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-full border transition-all ${
                          alreadyAdded
                            ? "bg-slate-100 text-slate-400 border-slate-200 cursor-default"
                            : "bg-[#7C9A82]/10 text-[#4D6452] border-[#7C9A82]/40 hover:bg-[#5F7A65] hover:text-white cursor-pointer"
                        }`}
                      >
                        {alreadyAdded ? (
                          <Check className="w-3 h-3" />
                        ) : (
                          <Plus className="w-3 h-3" />
                        )}
                        {skill}
                      </button>
                    )
                  })
                ) : (
                  <span className="text-[11px] text-slate-400 italic">
                    Semua skill sudah disetujui ke daftar utama.
                  </span>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* DAFTAR KEAHLIAN TERDAFTAR (BISA TAMBAH & HAPUS) */}
      <div className="space-y-3">
        <label htmlFor="skillInput" className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
          <Award className="w-3.5 h-3.5 text-[#5F7A65]" />
          Keahlian Terdaftar (Final)
        </label>

        <div className="flex gap-2">
          <Input
            id="skillInput"
            type="text"
            value={skillInput}
            onChange={(e) => {
              setSkillInput(e.target.value)
              if (duplicateNotice) setDuplicateNotice(null)
            }}
            onKeyDown={handleSkillKeyDown}
            placeholder="Ketik keahlian tambahan lalu tekan Enter"
            className="text-xs border-slate-200 focus-visible:ring-[#5F7A65]"
          />
          <Button
            type="button"
            variant="outline"
            onClick={() => handleAddSkill()}
            className="text-xs border-slate-200 text-[#5F7A65] hover:bg-[#7C9A82]/10 shrink-0 gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Tambah
          </Button>
        </div>

        {duplicateNotice && (
          <p className="text-[11px] text-amber-700 font-medium">{duplicateNotice}</p>
        )}

        <div className="flex flex-wrap gap-2 p-3.5 rounded-xl bg-slate-50/70 border border-slate-200/80 min-h-[52px]">
          {skills.length > 0 ? (
            skills.map((skill, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-1.5 text-xs font-medium pl-3 pr-1.5 py-1 rounded-full bg-white text-[#4D6452] border border-[#7C9A82]/40 shadow-2xs"
              >
                {skill}
                <button
                  type="button"
                  onClick={() => handleRemoveSkill(skill)}
                  title={`Hapus ${skill}`}
                  className="p-0.5 rounded-full text-slate-400 hover:bg-rose-100 hover:text-rose-600 transition-colors cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))
          ) : (
            <p className="text-xs text-slate-400 italic self-center">
              Belum ada keahlian terdaftar.
            </p>
          )}
        </div>
      </div>

      {/* TOMBOL SIMPAN */}
      <div className="pt-2 flex justify-end">
        <Button
          type="submit"
          disabled={isSubmitting}
          className="bg-[#5F7A65] hover:bg-[#4D6452] text-white text-xs font-semibold px-6 gap-2 shadow-sm shadow-[#5F7A65]/20 cursor-pointer"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" /> Menyimpan...
            </>
          ) : (
            <>
              <Save className="w-4 h-4" /> Simpan Perubahan Profil
            </>
          )}
        </Button>
      </div>
    </form>
  )
}