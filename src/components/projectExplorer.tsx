"use client"

import React, { useState } from "react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Search, ArrowUpRight, BookOpen, Trophy } from "lucide-react"

export interface ProjectItem {
  id: string
  title: string
  description: string
  category: "RESEARCH" | "COMPETITION"
  tags: string[]
  requirements: string[]
  maxApplicants: number
  openForBeginners: boolean
  authorName: string
  authorInstitution: string
  applicantCount: number
}

interface ProjectExplorerProps {
  type: "RESEARCH" | "COMPETITION"
  initialProjects: ProjectItem[]
}

const CATEGORY_FIELDS = [
  "Semua Bidang",
  "Teknologi Informasi",
  "Administrasi Bisnis",
  "Agrikultur & Pangan",
  "Marketing & Bisnis",
  "Desain & Kreatif",
]

export function ProjectExplorer({ type, initialProjects }: ProjectExplorerProps) {
  const [selectedField, setSelectedField] = useState("Semua Bidang")
  const [searchQuery, setSearchQuery] = useState("")
  const [onlyBeginner, setOnlyBeginner] = useState(false)

  const isResearch = type === "RESEARCH"

    // Logic Filtering Murni Berdasarkan Topik Riset / Jenis Lomba
    const filteredProjects = initialProjects.filter((p) => {
    // 1. Filter Bidang via Tags / Deskripsi
    const matchesField =
        selectedField === "Semua Bidang" ||
        p.tags.some((tag) => tag.toLowerCase().includes(selectedField.toLowerCase())) ||
        p.description.toLowerCase().includes(selectedField.toLowerCase())

    // 2. Filter Search Bar
    const matchesSearch =
        p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.authorName.toLowerCase().includes(searchQuery.toLowerCase())

    // 3. Filter Pemula Friendly (Khusus Lomba)
    const matchesBeginner = isResearch || !onlyBeginner || p.openForBeginners

    return matchesField && matchesSearch && matchesBeginner
    })

  return (
    <div className="space-y-8 p-8 max-w-7xl mx-auto w-full">
      
      {/* HEADER BAR & TITLE */}
      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#7C9A82]/10 flex items-center justify-center text-[#5F7A65]">
            {isResearch ? <BookOpen className="w-5 h-5" /> : <Trophy className="w-5 h-5" />}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              {isResearch ? "Daftar Riset Akademik Dosen" : "Daftar Lowongan Tim Lomba"}
            </h1>
            <p className="text-xs text-slate-500">
              {isResearch
                ? "Temukan topik riset, publikasi, dan posisi asisten laboratorium dosen kampus."
                : "Cari rekan tim lomba business plan, hackathon, UI/UX, dan kompetisi nasional."}
            </p>
          </div>
        </div>

        {/* PILLS CATEGORY FIELD / BIDANG */}
        <div className="pt-4 flex items-center gap-2 overflow-x-auto pb-2">
          <span className="text-xs font-semibold text-slate-400 mr-1 shrink-0">Filter Bidang:</span>
          {CATEGORY_FIELDS.map((field) => {
            const isActive = selectedField === field
            return (
              <button
                key={field}
                onClick={() => setSelectedField(field)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all border ${
                  isActive
                    ? "bg-[#5F7A65] text-white border-[#5F7A65] shadow-sm shadow-[#5F7A65]/20"
                    : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                }`}
              >
                {field}
              </button>
            )
          })}
        </div>
      </div>

      {/* SEARCH BAR & OPTIONAL BEGINNER TOGGLE */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-white p-4 rounded-xl border border-slate-200/80 shadow-sm">
        <div className="relative w-full sm:w-96">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={isResearch ? "Cari judul riset, dosen, atau skill..." : "Cari nama lomba, ketua tim, skill..."}
            className="pl-9 bg-slate-50 border-slate-200 focus-visible:ring-[#7C9A82] text-xs h-9 rounded-lg"
          />
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
          {/* Toggle Open for Beginners Hanya Muncul di Daftar Lomba */}
          {!isResearch && (
            <Button
              type="button"
              variant={onlyBeginner ? "default" : "outline"}
              onClick={() => setOnlyBeginner(!onlyBeginner)}
              className={`text-xs gap-1.5 h-9 rounded-lg transition-all ${
                onlyBeginner
                  ? "bg-[#5F7A65] hover:bg-[#4D6452] text-white border-[#5F7A65]"
                  : "border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
            >
              🌱 Open for Beginners Only
            </Button>
          )}

          <span className="text-xs text-slate-400 border-l border-slate-200 pl-3">
            Menampilkan <strong className="text-slate-700">{filteredProjects.length}</strong> hasil
          </span>
        </div>
      </div>

      {/* GRID KARTU PROJEK */}
      {filteredProjects.length === 0 ? (
        <div className="text-center py-16 border border-dashed rounded-2xl bg-white space-y-2">
          <p className="text-slate-500 font-semibold text-sm">Tidak ada lowongan yang cocok</p>
          <p className="text-slate-400 text-xs">Coba ubah kata kunci pencarian atau pilih kategori bidang lainnya.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((project) => (
            <Card
              key={project.id}
              className="border-slate-200/90 shadow-sm hover:shadow-md transition-all flex flex-col justify-between bg-white rounded-xl overflow-hidden group"
            >
              <CardHeader className="space-y-3 pb-3">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#7C9A82]/15 text-[#4D6452]">
                      {isResearch ? "🔬" : "🏆"} {project.tags[0] || "Umum"}
                    </span>
                    
                    {/* Badge Pemula HANYA untuk Lomba */}
                    {!isResearch && project.openForBeginners && (
                      <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                        🌱 Pemula Friendly
                      </span>
                    )}
                  </div>

                  <span className="text-[11px] text-slate-400 font-medium">
                    {project.applicantCount}/{project.maxApplicants} Terisi
                  </span>
                </div>

                <CardTitle className="text-base font-bold text-slate-900 group-hover:text-[#5F7A65] transition-colors leading-snug">
                  {project.title}
                </CardTitle>

                <CardDescription className="text-xs text-slate-500 flex items-center gap-1.5 pt-1">
                  <span className="w-2 h-2 rounded-full bg-[#7C9A82]"></span>
                  {isResearch ? "Dosen: " : "Ketua: "} {project.authorName} •{" "}
                  <span className="text-slate-400">{project.authorInstitution}</span>
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-4 text-xs text-slate-600 pb-4">
                <p className="line-clamp-3 leading-relaxed">{project.description}</p>

                <div className="space-y-1.5 pt-2 border-t border-slate-100">
                  <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                    {isResearch ? "Skill Required" : "Peran & Skill Dicari"}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {project.requirements.map((req, idx) => (
                      <span key={idx} className="text-[10px] font-medium bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md">
                        {req}
                      </span>
                    ))}
                  </div>
                </div>
              </CardContent>

              <CardFooter className="pt-3 border-t border-slate-100 bg-slate-50/50">
                <Button className="w-full bg-[#5F7A65] hover:bg-[#4D6452] text-white text-xs font-medium rounded-lg gap-1.5 shadow-sm shadow-[#5F7A65]/20">
                  {isResearch ? "Lamar Riset" : "Gabung Tim"} <ArrowUpRight className="w-3.5 h-3.5" />
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}