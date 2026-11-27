"use client"

import React, { useState, useMemo } from "react"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Search,
  Plus,
  BookOpen,
  Sparkles,
  CheckCircle2,
  Filter,
  ArrowUpRight,
  GraduationCap,
  Bell,
  Trophy,
  Clock,
  AlertCircle,
  FileWarning,
  X,
} from "lucide-react"

interface ProjectItem {
  id: string
  title: string
  description: string
  category: string
  tags: string[]
  requirements: string[]
  maxApplicants: number
  openForBeginners: boolean
  status: string
  author: {
    fullName: string
    institution: string
  }
  isOwner: boolean
  acceptedCount: number
  totalApplicantsCount: number
  userApplicationStatus: string | null // "PENDING" | "ACCEPTED" | "REJECTED" | null
}

interface DashboardClientFeedProps {
  studentName: string
  followedResearchCount: number
  myCompetitionsCount: number
  pendingApplicationsCount: number
  cvStatus: "VERIFIED" | "UNVERIFIED" | "MISSING"
  researchProjects: ProjectItem[]
  competitionProjects: ProjectItem[]
  applyAction: (formData: FormData) => Promise<void>
}

export function DashboardClientFeed({
  followedResearchCount,
  myCompetitionsCount,
  pendingApplicationsCount,
  cvStatus,
  researchProjects,
  competitionProjects,
  applyAction,
}: DashboardClientFeedProps) {
  const hasCv = cvStatus !== "MISSING"
  const [searchQuery, setSearchQuery] = useState("")

  // State Filter Riset
  const [showResearchFilter, setShowResearchFilter] = useState(false)
  const [selectedResearchTag, setSelectedResearchTag] = useState<string>("ALL")

  // State Filter Lomba
  const [showCompFilter, setShowCompFilter] = useState(false)
  const [selectedCompTag, setSelectedCompTag] = useState<string>("ALL")
  const [onlyBeginnerFriendly, setOnlyBeginnerFriendly] = useState(false)

  // Ambil daftar kategori unik dari data riset & lomba
  const researchTags = useMemo(() => {
    const tags = new Set<string>()
    researchProjects.forEach((p) => p.tags.forEach((t) => tags.add(t)))
    return Array.from(tags)
  }, [researchProjects])

  const compTags = useMemo(() => {
    const tags = new Set<string>()
    competitionProjects.forEach((p) => p.tags.forEach((t) => tags.add(t)))
    return Array.from(tags)
  }, [competitionProjects])

  // Filter Riset (dibatasi maksimal 4 item terbaru)
  const filteredResearch = useMemo(() => {
    return researchProjects
      .filter((project) => {
        const matchesTag =
          selectedResearchTag === "ALL" || project.tags.includes(selectedResearchTag)
        const q = searchQuery.toLowerCase().trim()
        const matchesSearch =
          !q ||
          project.title.toLowerCase().includes(q) ||
          project.author.fullName.toLowerCase().includes(q) ||
          project.requirements.some((r) => r.toLowerCase().includes(q)) ||
          project.tags.some((t) => t.toLowerCase().includes(q))
        return matchesTag && matchesSearch
      })
      .slice(0, 4)
  }, [researchProjects, selectedResearchTag, searchQuery])

  // Filter Lomba (dibatasi maksimal 4 item terbaru)
  const filteredCompetitions = useMemo(() => {
    return competitionProjects
      .filter((comp) => {
        const matchesTag = selectedCompTag === "ALL" || comp.tags.includes(selectedCompTag)
        const matchesBeginner = !onlyBeginnerFriendly || comp.openForBeginners
        const q = searchQuery.toLowerCase().trim()
        const matchesSearch =
          !q ||
          comp.title.toLowerCase().includes(q) ||
          comp.author.fullName.toLowerCase().includes(q) ||
          comp.requirements.some((r) => r.toLowerCase().includes(q)) ||
          comp.tags.some((t) => t.toLowerCase().includes(q))
        return matchesTag && matchesBeginner && matchesSearch
      })
      .slice(0, 4)
  }, [competitionProjects, selectedCompTag, onlyBeginnerFriendly, searchQuery])

  return (
    <>
      {/* HEADER NAVBAR */}
      <header className="h-16 bg-white border-b border-slate-200 px-8 flex items-center justify-between sticky top-0 z-10">
        <div className="relative w-96">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari tim lomba, topik riset, dosen, atau skill..."
            className="pl-9 pr-8 bg-slate-50 border-slate-200 focus-visible:ring-[#7C9A82] text-xs h-9 rounded-lg"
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
        <div className="flex items-center gap-4">
          <Link href="/student/applications">
            <Button variant="ghost" size="icon" className="text-slate-500 hover:text-slate-900 rounded-full relative">
              <Bell className="w-4 h-4" />
              {pendingApplicationsCount > 0 && (
                <span className="w-2 h-2 rounded-full bg-amber-500 absolute top-2 right-2" />
              )}
            </Button>
          </Link>
          <Link href="/student/teams/create">
            <Button className="bg-[#5F7A65] hover:bg-[#4D6452] text-white shadow-sm shadow-[#5F7A65]/30 text-xs font-medium gap-2 cursor-pointer">
              <Plus className="w-4 h-4" /> Buat Tim Lomba
            </Button>
          </Link>
        </div>
      </header>

      {/* DASHBOARD BODY */}
      <main className="p-8 space-y-8 max-w-7xl mx-auto w-full">
        {/* HERO BANNER MATCHADEMIC */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#2D3A2F] via-[#3E5041] to-[#5F7A65] p-8 text-white shadow-lg shadow-[#5F7A65]/10">
          <div className="relative z-10 max-w-xl space-y-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-medium bg-white/10 backdrop-blur-md text-[#E1EADF] border border-white/10">
              <Sparkles className="w-3.5 h-3.5 text-[#A3BEA8]" /> AI CV Matcher Active
            </span>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
              Cari Tim Lomba & Riset Akademik Tanpa Canggung
            </h1>
            <p className="text-slate-200 text-xs md:text-sm leading-relaxed">
              Platform kolaborasi terpusat. Melamar 1-klik dengan profil AI-parsed tanpa ragu, tanpa sungkan chat manual.
            </p>
          </div>
          <div className="absolute right-[-20px] bottom-[-40px] opacity-10 pointer-events-none">
            <GraduationCap className="w-80 h-80 text-white" />
          </div>
        </div>

        {/* STATS SUMMARY BAR (4 KARTU SEJAJAR) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link
            href="/student/applications?tab=research"
            className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-sm hover:border-[#5F7A65]/50 hover:shadow-md transition-all flex items-center justify-between group"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-lg bg-[#7C9A82]/10 flex items-center justify-center text-[#5F7A65] shrink-0 group-hover:bg-[#5F7A65] group-hover:text-white transition-colors">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">Riset Diikuti</p>
                <p className="text-lg font-bold text-slate-900 mt-0.5">
                  {followedResearchCount} Projek
                </p>
              </div>
            </div>
            <ArrowUpRight className="w-4 h-4 text-slate-300 group-hover:text-[#5F7A65] transition-colors shrink-0" />
          </Link>

          <Link
            href="/student/applications?tab=competition"
            className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-sm hover:border-[#5F7A65]/50 hover:shadow-md transition-all flex items-center justify-between group"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600 shrink-0 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                <Trophy className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">Lomba Kamu</p>
                <p className="text-lg font-bold text-slate-900 mt-0.5">
                  {myCompetitionsCount} Tim
                </p>
              </div>
            </div>
            <ArrowUpRight className="w-4 h-4 text-slate-300 group-hover:text-indigo-600 transition-colors shrink-0" />
          </Link>

          <Link
            href="/student/applications"
            className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-sm hover:border-amber-400/60 hover:shadow-md transition-all flex items-center justify-between group"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-lg bg-amber-50 flex items-center justify-center text-amber-600 shrink-0 group-hover:bg-amber-500 group-hover:text-white transition-colors">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">Progress Lamaran</p>
                <p className="text-lg font-bold text-amber-600 mt-0.5">
                  {pendingApplicationsCount > 0
                    ? `${pendingApplicationsCount} Menunggu`
                    : "0 Menunggu"}
                </p>
              </div>
            </div>
            <ArrowUpRight className="w-4 h-4 text-slate-300 group-hover:text-amber-600 transition-colors shrink-0" />
          </Link>

          <Link
            href="/student/profile"
            className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-sm hover:border-emerald-400/60 hover:shadow-md transition-all flex items-center justify-between group"
          >
            <div className="flex items-center gap-3.5">
              {cvStatus === "VERIFIED" && (
                <>
                  <div className="w-11 h-11 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600 shrink-0">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-500">Status CV Kamu</p>
                    <p className="text-base font-bold text-emerald-600 mt-0.5">Terverifikasi AI</p>
                  </div>
                </>
              )}

              {cvStatus === "UNVERIFIED" && (
                <>
                  <div className="w-11 h-11 rounded-lg bg-amber-50 flex items-center justify-center text-amber-600 shrink-0">
                    <AlertCircle className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-500">Status CV Kamu</p>
                    <p className="text-sm font-bold text-amber-600 mt-0.5">
                      Belum Diekstrak AI
                    </p>
                  </div>
                </>
              )}

              {cvStatus === "MISSING" && (
                <>
                  <div className="w-11 h-11 rounded-lg bg-rose-50 flex items-center justify-center text-rose-600 shrink-0">
                    <FileWarning className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-500">Status CV Kamu</p>
                    <p className="text-sm font-bold text-rose-600 mt-0.5">
                      Belum Upload CV
                    </p>
                  </div>
                </>
              )}
            </div>
            <ArrowUpRight className="w-4 h-4 text-slate-300 group-hover:text-[#5F7A65] transition-colors shrink-0" />
          </Link>
        </div>

        {/* SEKSI 1: PROJEK RISET TERBARU (MAKSIMAL 4) */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-[#5F7A65]" /> Projek Riset Terbaru
              </h2>
              <p className="text-xs text-slate-500">
                4 lowongan riset dosen terbaru yang sedang membuka pendaftaran asisten.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowResearchFilter(!showResearchFilter)}
                className={`border-slate-200 text-xs gap-1.5 rounded-lg cursor-pointer ${
                  showResearchFilter || selectedResearchTag !== "ALL"
                    ? "bg-[#5F7A65]/10 text-[#4D6452] border-[#5F7A65]/40"
                    : "text-slate-600"
                }`}
              >
                <Filter className="w-3.5 h-3.5" />
                {selectedResearchTag === "ALL" ? "Filter Kategori" : selectedResearchTag}
              </Button>
              <Link href="/student/research">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="text-xs font-semibold text-[#5F7A65] hover:text-[#4D6452] hover:bg-[#5F7A65]/10 rounded-lg gap-1 cursor-pointer"
                >
                  Lihat Semua <ArrowUpRight className="w-3.5 h-3.5" />
                </Button>
              </Link>
            </div>
          </div>

          {/* PANEL FILTER KATEGORI RISET */}
          {showResearchFilter && (
            <div className="flex flex-wrap items-center gap-2 p-3.5 rounded-xl bg-white border border-slate-200/90 shadow-xs">
              <span className="text-[11px] font-semibold text-slate-500 mr-1">Bidang Riset:</span>
              <button
                type="button"
                onClick={() => setSelectedResearchTag("ALL")}
                className={`text-[11px] font-medium px-3 py-1 rounded-full transition-colors cursor-pointer ${
                  selectedResearchTag === "ALL"
                    ? "bg-[#5F7A65] text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                Semua ({researchProjects.length})
              </button>
              {researchTags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setSelectedResearchTag(tag)}
                  className={`text-[11px] font-medium px-3 py-1 rounded-full transition-colors cursor-pointer ${
                    selectedResearchTag === tag
                      ? "bg-[#5F7A65] text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          )}

          {filteredResearch.length === 0 ? (
            <div className="text-center py-12 border border-dashed rounded-2xl bg-white">
              <p className="text-slate-400 text-sm">
                Tidak ada riset akademik yang cocok dengan filter saat ini.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {filteredResearch.map((project) => {
                const isFull =
                  project.status === "CLOSED" ||
                  project.acceptedCount >= project.maxApplicants
                return (
                  <Card
                    key={project.id}
                    className="relative group border-slate-200/90 hover:border-[#5F7A65]/50 shadow-sm hover:shadow-md transition-all bg-white rounded-xl overflow-hidden flex flex-col justify-between"
                  >
                    <CardHeader className="space-y-2.5 pb-3">
                      <div className="flex justify-between items-center gap-1">
                        <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#7C9A82]/15 text-[#4D6452] truncate max-w-[140px]">
                          🔬 {project.tags[0] || "Akademik"}
                        </span>
                        <span className="text-[11px] text-slate-400 font-medium shrink-0">
                          {project.acceptedCount}/{project.maxApplicants} Orang
                        </span>
                      </div>

                      <CardTitle className="text-sm font-bold text-slate-900 group-hover:text-[#5F7A65] transition-colors leading-snug line-clamp-2">
                        <Link
                          href={`/student/projects/${project.id}`}
                          className="focus:outline-none"
                        >
                          {project.title}
                        </Link>
                      </CardTitle>

                      <CardDescription className="text-xs text-slate-500 flex items-center gap-1.5 pt-0.5">
                        <span className="w-2 h-2 rounded-full bg-[#7C9A82] shrink-0"></span>
                        <span className="truncate">{project.author.fullName}</span>
                      </CardDescription>
                    </CardHeader>

                    <CardContent className="space-y-3 text-xs text-slate-600 pb-4">
                      <p className="line-clamp-2 leading-relaxed">{project.description}</p>

                      <div className="space-y-1.5 pt-2 border-t border-slate-100">
                        <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                          Skill Required
                        </span>
                        <div className="flex flex-wrap gap-1">
                          {project.requirements.slice(0, 3).map((req, idx) => (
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
                        <Link href="/student/research?tab=my-projects" className="w-full">
                          <Button
                            type="button"
                            variant="outline"
                            className="w-full text-xs font-semibold border-[#5F7A65]/40 bg-[#7C9A82]/10 text-[#4D6452] hover:bg-[#7C9A82]/20 rounded-lg cursor-pointer"
                          >
                            👑 Proyek Anda ({project.totalApplicantsCount})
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
                              ? "✓ Diterima di Riset Ini"
                              : project.userApplicationStatus === "REJECTED"
                              ? "Lamaran Ditolak"
                              : "⏳ Menunggu Review"}
                          </Button>
                        </Link>
                      ) : isFull ? (
                        <Button
                          type="button"
                          disabled
                          className="w-full bg-slate-200 text-slate-500 text-xs font-medium rounded-lg"
                        >
                          Kuota Terpenuhi
                        </Button>
                      ) : !hasCv ? (
                        <Link href="/student/profile" className="w-full">
                          <Button
                            type="button"
                            variant="outline"
                            className="w-full border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-semibold rounded-lg gap-1.5 cursor-pointer"
                          >
                            📄 Upload CV dulu
                          </Button>
                        </Link>
                      ) : (
                        <form action={applyAction} className="w-full">
                          <input type="hidden" name="projectId" value={project.id} />
                          <Button
                            type="submit"
                            className="w-full bg-[#5F7A65] hover:bg-[#4D6452] text-white text-xs font-medium rounded-lg gap-1.5 shadow-sm shadow-[#5F7A65]/20 cursor-pointer"
                          >
                            Lamar Riset <ArrowUpRight className="w-3.5 h-3.5" />
                          </Button>
                        </form>
                      )}
                    </CardFooter>
                  </Card>
                )
              })}
            </div>
          )}
        </section>

        {/* SEKSI 2: LOWONGAN LOMBA TERBARU (MAKSIMAL 4) */}
        <section className="space-y-4 pt-4">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
                <Trophy className="w-5 h-5 text-amber-600" /> Lowongan Lomba Terbaru
              </h2>
              <p className="text-xs text-slate-500">
                4 rekrutmen tim lomba terbaru dari mahasiswa lain yang sedang mencari anggota.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowCompFilter(!showCompFilter)}
                className={`border-slate-200 text-xs gap-1.5 rounded-lg cursor-pointer ${
                  showCompFilter || selectedCompTag !== "ALL" || onlyBeginnerFriendly
                    ? "bg-amber-50 text-amber-800 border-amber-300"
                    : "text-slate-600"
                }`}
              >
                <Filter className="w-3.5 h-3.5" />
                {selectedCompTag === "ALL" ? "Filter Kategori" : selectedCompTag}
              </Button>
              <Link href="/student/competitions">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="text-xs font-semibold text-[#5F7A65] hover:text-[#4D6452] hover:bg-[#5F7A65]/10 rounded-lg gap-1 cursor-pointer"
                >
                  Lihat Semua <ArrowUpRight className="w-3.5 h-3.5" />
                </Button>
              </Link>
            </div>
          </div>

          {/* PANEL FILTER KATEGORI LOMBA */}
          {showCompFilter && (
            <div className="flex flex-wrap items-center gap-2 p-3.5 rounded-xl bg-white border border-slate-200/90 shadow-xs">
              <span className="text-[11px] font-semibold text-slate-500 mr-1">Kategori Lomba:</span>
              <button
                type="button"
                onClick={() => setSelectedCompTag("ALL")}
                className={`text-[11px] font-medium px-3 py-1 rounded-full transition-colors cursor-pointer ${
                  selectedCompTag === "ALL"
                    ? "bg-[#5F7A65] text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                Semua ({competitionProjects.length})
              </button>
              {compTags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setSelectedCompTag(tag)}
                  className={`text-[11px] font-medium px-3 py-1 rounded-full transition-colors cursor-pointer ${
                    selectedCompTag === tag
                      ? "bg-[#5F7A65] text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {tag}
                </button>
              ))}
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
            </div>
          )}

          {filteredCompetitions.length === 0 ? (
            <div className="text-center py-12 border border-dashed rounded-2xl bg-white">
              <p className="text-slate-400 text-sm">
                Belum ada lowongan tim lomba dari mahasiswa lain yang sesuai dengan filter.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {filteredCompetitions.map((comp) => {
                const isFull =
                  comp.status === "CLOSED" || comp.acceptedCount >= comp.maxApplicants
                return (
                  <Card
                    key={comp.id}
                    className="border-slate-200/90 shadow-sm hover:shadow-md transition-all flex flex-col justify-between bg-white rounded-xl overflow-hidden group"
                  >
                    <CardHeader className="space-y-2.5 pb-3">
                      <div className="flex justify-between items-center gap-1">
                        <div className="flex items-center gap-1 flex-wrap">
                          <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200/60">
                            🏆 {comp.tags[0] || "Business Plan"}
                          </span>
                          {comp.openForBeginners && (
                            <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                              🌱 Pemula
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] text-slate-400 font-medium shrink-0">
                          {comp.acceptedCount}/{comp.maxApplicants}
                        </span>
                      </div>

                      <Link href={`/student/projects/${comp.id}`}>
                        <CardTitle className="text-sm font-bold text-slate-900 group-hover:text-[#5F7A65] transition-colors leading-snug line-clamp-2">
                          {comp.title}
                        </CardTitle>
                      </Link>

                      <CardDescription className="text-xs text-slate-500 flex items-center gap-1.5 pt-0.5">
                        <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0"></span>
                        <span className="truncate">Ketua: {comp.author.fullName}</span>
                      </CardDescription>
                    </CardHeader>

                    <CardContent className="space-y-3 text-xs text-slate-600 pb-4">
                      <p className="line-clamp-2 leading-relaxed">{comp.description}</p>

                      <div className="space-y-1.5 pt-2 border-t border-slate-100">
                        <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                          Peran & Skill Dicari
                        </span>
                        <div className="flex flex-wrap gap-1">
                          {comp.requirements.slice(0, 3).map((req, idx) => (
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
                      {comp.userApplicationStatus ? (
                        <Link href="/student/applications" className="w-full">
                          <Button
                            type="button"
                            variant="outline"
                            className="w-full text-xs font-semibold border-emerald-200 bg-emerald-50 text-emerald-700 rounded-lg"
                          >
                            {comp.userApplicationStatus === "ACCEPTED"
                              ? "✓ Anggota Terpilih"
                              : comp.userApplicationStatus === "REJECTED"
                              ? "Lamaran Ditolak"
                              : "⏳ Menunggu Ketua"}
                          </Button>
                        </Link>
                      ) : isFull ? (
                        <Button
                          type="button"
                          disabled
                          className="w-full bg-slate-200 text-slate-500 text-xs font-medium rounded-lg"
                        >
                          Tim Sudah Penuh
                        </Button>
                      ) : !hasCv ? (
                        <Link href="/student/profile" className="w-full">
                          <Button
                            type="button"
                            variant="outline"
                            className="w-full border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-semibold rounded-lg gap-1.5 cursor-pointer"
                          >
                            📄 Upload CV dulu
                          </Button>
                        </Link>
                      ) : (
                        <form action={applyAction} className="w-full">
                          <input type="hidden" name="projectId" value={comp.id} />
                          <Button
                            type="submit"
                            className="w-full bg-[#5F7A65] hover:bg-[#4D6452] text-white text-xs font-medium rounded-lg gap-1.5 shadow-sm shadow-[#5F7A65]/20 cursor-pointer"
                          >
                            Gabung Tim <ArrowUpRight className="w-3.5 h-3.5" />
                          </Button>
                        </form>
                      )}
                    </CardFooter>
                  </Card>
                )
              })}
            </div>
          )}
        </section>
      </main>
    </>
  )
}