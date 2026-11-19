"use client"

import React, { useState, useMemo } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Search,
  BookOpen,
  Trophy,
  ArrowUpRight,
  X,
  Filter,
} from "lucide-react"

export interface ProjectItem {
  id: string
  title: string
  description: string
  category: string
  tags: string[]
  requirements: string[]
  maxApplicants: number
  openForBeginners: boolean
  status?: string
  authorName: string
  authorInstitution: string
  applicantCount: number
  totalApplicantsCount?: number
  isOwner?: boolean
  userApplicationStatus?: string | null
}

interface ProjectExplorerProps {
  type: "RESEARCH" | "COMPETITION"
  initialProjects: ProjectItem[]
  hasCv?: boolean
  applyAction?: (formData: FormData) => Promise<void>
}

export function ProjectExplorer({
  type,
  initialProjects,
  hasCv = true,
  applyAction,
}: ProjectExplorerProps) {
  const searchParams = useSearchParams()
  const highlightedId = searchParams.get("highlight")

  const [searchQuery, setSearchQuery] = useState("")
  const [selectedTag, setSelectedTag] = useState<string>("ALL")
  const [onlyBeginnerFriendly, setOnlyBeginnerFriendly] = useState(false)

  const isResearch = type === "RESEARCH"

  const allTags = useMemo(() => {
    const tags = new Set<string>()
    initialProjects.forEach((p) => p.tags.forEach((t) => tags.add(t)))
    return Array.from(tags)
  }, [initialProjects])

  const filteredProjects = useMemo(() => {
    return initialProjects.filter((item) => {
      const matchesTag = selectedTag === "ALL" || item.tags.includes(selectedTag)
      const matchesBeginner = !onlyBeginnerFriendly || item.openForBeginners
      const q = searchQuery.toLowerCase().trim()
      const matchesSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.authorName.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.requirements.some((r) => r.toLowerCase().includes(q)) ||
        item.tags.some((t) => t.toLowerCase().includes(q))
      return matchesTag && matchesBeginner && matchesSearch
    })
  }, [initialProjects, selectedTag, onlyBeginnerFriendly, searchQuery])

  return (
    <div className="p-8 space-y-6 max-w-7xl mx-auto w-full">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2.5">
            {isResearch ? (
              <>
                <BookOpen className="w-6 h-6 text-[#5F7A65]" /> Daftar Projek Riset Dosen
              </>
            ) : (
              <>
                <Trophy className="w-6 h-6 text-amber-600" /> Daftar Tim & Lomba Mahasiswa
              </>
            )}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            {isResearch
              ? "Eksplorasi topik penelitian dosen yang sedang membuka rekrutmen asisten mahasiswa dan lamar 1-klik."
              : "Temukan tim kompetisi lintas jurusan yang sesuai dengan keahlianmu."}
          </p>
        </div>

        {/* SEARCH BAR */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              isResearch
                ? "Cari judul riset, dosen, atau skill..."
                : "Cari nama lomba, ketua tim, atau skill..."
            }
            className="pl-9 pr-8 bg-white border-slate-200 focus-visible:ring-[#5F7A65] text-xs h-9 rounded-lg"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* FILTER BAR */}
      <div className="flex flex-wrap items-center gap-2 p-3.5 rounded-xl bg-white border border-slate-200/90 shadow-xs">
        <span className="text-[11px] font-semibold text-slate-500 flex items-center gap-1 mr-1">
          <Filter className="w-3.5 h-3.5 text-[#5F7A65]" /> Kategori:
        </span>
        <button
          type="button"
          onClick={() => setSelectedTag("ALL")}
          className={`text-[11px] font-medium px-3 py-1 rounded-full transition-colors cursor-pointer ${
            selectedTag === "ALL"
              ? "bg-[#5F7A65] text-white"
              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
          }`}
        >
          Semua ({initialProjects.length})
        </button>
        {allTags.map((tag) => (
          <button
            key={tag}
            type="button"
            onClick={() => setSelectedTag(tag)}
            className={`text-[11px] font-medium px-3 py-1 rounded-full transition-colors cursor-pointer ${
              selectedTag === tag
                ? "bg-[#5F7A65] text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            {tag}
          </button>
        ))}

        {!isResearch && (
          <>
            <div className="h-4 w-px bg-slate-200 mx-1" />
            <button
              type="button"
              onClick={() => setOnlyBeginnerFriendly(!onlyBeginnerFriendly)}
              className={`text-[11px] font-semibold px-3 py-1 rounded-full border transition-colors cursor-pointer ${
                onlyBeginnerFriendly
                  ? "bg-emerald-600 text-white border-emerald-600"
                  : "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
              }`}
            >
              🌱 Pemula Friendly
            </button>
          </>
        )}
      </div>

      {/* GRID DAFTAR PROYEK */}
      {filteredProjects.length === 0 ? (
        <div className="text-center py-16 border border-dashed rounded-2xl bg-white">
          <p className="text-slate-400 text-sm">
            Tidak ada {isResearch ? "projek riset" : "tim lomba"} yang sesuai dengan pencarian atau filter.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((project) => {
            const isFull =
              project.status === "CLOSED" ||
              project.applicantCount >= project.maxApplicants
            const isHighlighted = highlightedId === project.id

            return (
              <Card
                key={project.id}
                className={`relative group border-slate-200/90 hover:border-[#5F7A65]/50 shadow-sm hover:shadow-md transition-all bg-white rounded-xl overflow-hidden flex flex-col justify-between cursor-pointer" ${
                  isHighlighted ? "ring-2 ring-[#5F7A65]" : ""
                }`}
              >
                <CardHeader className="space-y-3 pb-3">
                  <div className="flex justify-between items-center gap-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span
                        className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                          isResearch
                            ? "bg-[#7C9A82]/15 text-[#4D6452]"
                            : "bg-amber-50 text-amber-700 border border-amber-200/60"
                        }`}
                      >
                        {isResearch ? "🔬" : "🏆"}{" "}
                        {project.tags[0] || (isResearch ? "Akademik" : "Kompetisi")}
                      </span>
                      {project.openForBeginners && (
                        <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                          🌱 Pemula Friendly
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-slate-400 font-medium shrink-0">
                      Kuota: {project.applicantCount}/{project.maxApplicants}
                    </span>
                  </div>

                  <CardTitle className="text-base font-bold text-slate-900 group-hover:text-[#5F7A65] transition-colors leading-snug">
                    <Link
                      href={`/student/projects/${project.id}`}
                      className="after:absolute after:inset-0 focus:outline-none">
                    {project.title}
                    </Link>
                  </CardTitle>

                  <CardDescription className="text-xs text-slate-500 flex items-center gap-1.5 pt-1">
                    <span
                      className={`w-2 h-2 rounded-full ${
                        isResearch ? "bg-[#7C9A82]" : "bg-amber-500"
                      }`}
                    />
                    {isResearch ? project.authorName : `Ketua: ${project.authorName}`} •{" "}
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
                        <span
                          key={idx}
                          className="text-[10px] font-medium bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md"
                        >
                          {req}
                        </span>
                      ))}
                    </div>
                  </div>
                </CardContent>

                <CardFooter className="pt-3 border-t border-slate-100 bg-slate-50/50">
                  {project.isOwner ? (
                    <Link href="/student/talent" className="w-full">
                      <Button
                        type="button"
                        variant="outline"
                        className="w-full text-xs font-semibold border-[#5F7A65]/40 bg-[#7C9A82]/10 text-[#4D6452] hover:bg-[#7C9A82]/20 rounded-lg cursor-pointer"
                      >
                        👑 Tim/Proyek Anda ({project.totalApplicantsCount ?? 0} Pelamar)
                      </Button>
                    </Link>
                  ) : project.userApplicationStatus ? (
                    <Link href="/student/applications" className="w-full">
                      <Button
                        type="button"
                        variant="outline"
                        className="w-full text-xs font-semibold border-emerald-200 bg-emerald-50 text-emerald-700 rounded-lg"
                      >
                        {project.userApplicationStatus === "ACCEPTED"
                          ? isResearch
                            ? "✓ Diterima di Riset Ini"
                            : "✓ Anggota Tim Terpilih"
                          : project.userApplicationStatus === "REJECTED"
                          ? "Lamaran Ditolak"
                          : isResearch
                          ? "⏳ Menunggu Review Dosen"
                          : "⏳ Menunggu Ketua Tim"}
                      </Button>
                    </Link>
                  ) : isFull ? (
                    <Button
                      type="button"
                      disabled
                      className="w-full bg-slate-200 text-slate-500 text-xs font-medium rounded-lg"
                    >
                      {isResearch ? "Kuota Terpenuhi" : "Tim Sudah Penuh"}
                    </Button>
                  ) : !hasCv ? (
                    <Link href="/student/profile" className="w-full">
                      <Button
                        type="button"
                        variant="outline"
                        className="w-full border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-semibold rounded-lg gap-1.5 cursor-pointer"
                      >
                        📄 Upload CV untuk Melamar
                      </Button>
                    </Link>
                  ) : applyAction ? (
                    <form action={applyAction} className="w-full">
                      <input type="hidden" name="projectId" value={project.id} />
                      <Button
                        type="submit"
                        className="w-full bg-[#5F7A65] hover:bg-[#4D6452] text-white text-xs font-medium rounded-lg gap-1.5 shadow-sm shadow-[#5F7A65]/20 cursor-pointer"
                      >
                        {isResearch ? "Lamar Riset (1-Klik)" : "Gabung Tim (1-Klik)"}{" "}
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </Button>
                    </form>
                  ) : null}
                </CardFooter>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}