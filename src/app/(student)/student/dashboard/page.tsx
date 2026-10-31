import React from "react"
import { db } from "@/lib/db"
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
  Clock
} from "lucide-react"

export default async function DashboardPage() {
  // 1. Query Khusus Riset Dosen (RESEARCH)
  const recentResearch = await db.project.findMany({
    where: {
      category: "RESEARCH",
    },
    include: {
      author: {
        select: {
          fullName: true,
          institution: true,
        },
      },
      applications: true,
    },
    orderBy: {
      createdAt: "desc",
    },
    take: 3,
  })

  // 2. Query Khusus Tim Lomba Mahasiswa (COMPETITION)
  const recentCompetitions = await db.project.findMany({
    where: {
      category: "COMPETITION",
    },
    include: {
      author: {
        select: {
          fullName: true,
          institution: true,
        },
      },
      applications: true,
    },
    orderBy: {
      createdAt: "desc",
    },
    take: 3,
  })

  return (
    <>
      {/* HEADER NAVBAR */}
      <header className="h-16 bg-white border-b border-slate-200 px-8 flex items-center justify-between sticky top-0 z-10">
        <div className="relative w-96">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <Input 
            placeholder="Cari tim lomba, topik riset, dosen..." 
            className="pl-9 bg-slate-50 border-slate-200 focus-visible:ring-[#7C9A82] text-xs h-9 rounded-lg"
          />
        </div>
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" className="text-slate-500 hover:text-slate-900 rounded-full">
            <Bell className="w-4 h-4" />
          </Button>
          <Button className="bg-[#5F7A65] hover:bg-[#4D6452] text-white shadow-sm shadow-[#5F7A65]/30 text-xs font-medium gap-2">
            <Plus className="w-4 h-4" /> Buat Tim Lomba
          </Button>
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

        {/* STATS SUMMARY BAR */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* KIRI: Riset Diikuti */}
          <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-[#7C9A82]/10 flex items-center justify-center text-[#5F7A65] shrink-0">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">Riset Diikuti</p>
              <p className="text-xl font-bold text-slate-900 mt-0.5">1 Projek</p>
            </div>
          </div>

          {/* TENGAH: Progress Lamaran */}
          <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-amber-50 flex items-center justify-center text-amber-600 shrink-0">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">Progress Lamaran</p>
              <p className="text-xl font-bold text-amber-600 mt-0.5">2 Menunggu</p>
            </div>
          </div>

          {/* KANAN: Status CV Kamu */}
          <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600 shrink-0">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">Status CV Kamu</p>
              <p className="text-xl font-bold text-emerald-600 mt-0.5">Terverifikasi AI</p>
            </div>
          </div>
        </div>

        {/* SEKSI 1: PROJEK RISET TERAKHIR DILIHAT */}
        <section className="space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-[#5F7A65]" /> Projek Riset Terakhir Dilihat
              </h2>
              <p className="text-xs text-slate-500">Daftar riset dosen yang baru saja kamu eksplorasi.</p>
            </div>
            <Button variant="outline" size="sm" className="border-slate-200 text-slate-600 text-xs gap-1.5 rounded-lg">
              <Filter className="w-3.5 h-3.5" /> Filter Kategori
            </Button>
          </div>

          {recentResearch.length === 0 ? (
            <div className="text-center py-12 border border-dashed rounded-2xl bg-white">
              <p className="text-slate-400 text-sm">Belum ada riset akademik yang tersedia.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {recentResearch.map((project) => (
                <Card key={project.id} className="border-slate-200/90 shadow-sm hover:shadow-md transition-all flex flex-col justify-between bg-white rounded-xl overflow-hidden group">
                  <CardHeader className="space-y-3 pb-3">
                    <div className="flex justify-between items-center">
                      <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#7C9A82]/15 text-[#4D6452]">
                        🔬 {project.tags[0] || "Akademik"}
                      </span>
                      <span className="text-[11px] text-slate-400 font-medium">
                        Kuota: {project.maxApplicants} Orang
                      </span>
                    </div>

                    <CardTitle className="text-base font-bold text-slate-900 group-hover:text-[#5F7A65] transition-colors leading-snug">
                      {project.title}
                    </CardTitle>

                    <CardDescription className="text-xs text-slate-500 flex items-center gap-1.5 pt-1">
                      <span className="w-2 h-2 rounded-full bg-[#7C9A82]"></span>
                      {project.author.fullName} • <span className="text-slate-400">{project.author.institution}</span>
                    </CardDescription>
                  </CardHeader>

                  <CardContent className="space-y-4 text-xs text-slate-600 pb-4">
                    <p className="line-clamp-3 leading-relaxed">
                      {project.description}
                    </p>

                    <div className="space-y-1.5 pt-2 border-t border-slate-100">
                      <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Skill Required</span>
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
                    <Button className="w-full bg-[#5F7A65] hover:bg-[#4D6452] text-white text-xs font-medium rounded-lg gap-1.5 shadow-sm shadow-[#5F7A65]/20">
                      Lamar Riset (1-Click) <ArrowUpRight className="w-3.5 h-3.5" />
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          )}
        </section>

        {/* SEKSI 2: LOMBA TERAKHIR DILIHAT */}
        <section className="space-y-4 pt-4">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
                <Trophy className="w-5 h-5 text-amber-600" /> Lomba Terakhir Dilihat
              </h2>
              <p className="text-xs text-slate-500">Daftar tim lomba mahasiswa yang baru saja kamu intip.</p>
            </div>
            <Button variant="outline" size="sm" className="border-slate-200 text-slate-600 text-xs gap-1.5 rounded-lg">
              <Filter className="w-3.5 h-3.5" /> Filter Kategori Lomba
            </Button>
          </div>

          {recentCompetitions.length === 0 ? (
            <div className="text-center py-12 border border-dashed rounded-2xl bg-white">
              <p className="text-slate-400 text-sm">Belum ada lowongan tim lomba saat ini.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {recentCompetitions.map((comp) => (
                <Card key={comp.id} className="border-slate-200/90 shadow-sm hover:shadow-md transition-all flex flex-col justify-between bg-white rounded-xl overflow-hidden group">
                  <CardHeader className="space-y-3 pb-3">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200/60">
                          🏆 {comp.tags[0] || "Business Plan"}
                        </span>
                        {comp.openForBeginners && (
                          <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                            🌱 Pemula Friendly
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] text-slate-400 font-medium">
                        {comp.applications.length}/{comp.maxApplicants} Terisi
                      </span>
                    </div>

                    <CardTitle className="text-base font-bold text-slate-900 group-hover:text-[#5F7A65] transition-colors leading-snug">
                      {comp.title}
                    </CardTitle>

                    <CardDescription className="text-xs text-slate-500 flex items-center gap-1.5 pt-1">
                      <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                      Ketua: {comp.author.fullName} • <span className="text-slate-400">{comp.author.institution}</span>
                    </CardDescription>
                  </CardHeader>

                  <CardContent className="space-y-4 text-xs text-slate-600 pb-4">
                    <p className="line-clamp-3 leading-relaxed">
                      {comp.description}
                    </p>

                    <div className="space-y-1.5 pt-2 border-t border-slate-100">
                      <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Peran & Skill Dicari</span>
                      <div className="flex flex-wrap gap-1.5">
                        {comp.requirements.map((req, idx) => (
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
                    <Button className="w-full bg-[#5F7A65] hover:bg-[#4D6452] text-white text-xs font-medium rounded-lg gap-1.5 shadow-sm shadow-[#5F7A65]/20">
                      Gabung Tim (1-Click) <ArrowUpRight className="w-3.5 h-3.5" />
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          )}
        </section>
      </main>
    </>
  )
}