import React from "react"
import { db } from "@/lib/db"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Sparkles, BookOpen, Trophy, ArrowUpRight, CheckCircle2, Wand2, Lightbulb, UserCheck } from "lucide-react"

export default async function AIMatcherPage() {
  // Simulasi user mahasiswa yang sedang login (Rian Pratama)
  const currentUser = await db.user.findFirst({
    where: { email: "rian.pratama@student.ac.id" },
    include: {
      studentProfile: true,
    },
  })

  if (!currentUser) {
    return <div className="p-8 text-center text-slate-500">User tidak ditemukan. Silakan jalankan seed data.</div>
  }

  const userSkills = currentUser.studentProfile?.parsedSkills || ["Next.js", "TypeScript", "Tailwind CSS", "Figma"]

  // Ambil semua projek untuk dihitung tingkat kecocokannya
  const allProjects = await db.project.findMany({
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
  })

  // Simulasi kalkulasi kecocokan berbasis overlap skill
  const matchedProjects = allProjects.map((project) => {
    const matchedSkills = project.requirements.filter((req) =>
      userSkills.some((skill) => skill.toLowerCase().includes(req.toLowerCase()) || req.toLowerCase().includes(skill.toLowerCase()))
    )

    // Hitung persentase skor kasar
    let score = Math.round((matchedSkills.length / Math.max(project.requirements.length, 1)) * 100)
    if (score === 0) score = 60 // Base score untuk eksplorasi
    if (score > 98) score = 95

    return {
      ...project,
      matchScore: score,
      matchedSkills,
    }
  }).sort((a, b) => b.matchScore - a.matchScore)

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8 w-full">
      {/* HEADER HERO */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#2D3A2F] via-[#3E5041] to-[#5F7A65] p-8 text-white shadow-lg shadow-[#5F7A65]/10">
        <div className="relative z-10 max-w-2xl space-y-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/10 backdrop-blur-md text-[#E1EADF] border border-white/10">
            <Sparkles className="w-3.5 h-3.5 text-[#A3BEA8]" /> Smart Matchmaking Engine
          </span>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
            AI Match Matcher
          </h1>
          <p className="text-slate-200 text-xs md:text-sm leading-relaxed">
            Sistem mencocokkan profil CV dan skill kamu secara otomatis dengan seluruh lowongan riset dosen dan tim lomba yang tersedia.
          </p>
        </div>
      </div>

      {/* RINGKASAN PROFIL SKILL USER */}
      <Card className="border-slate-200/90 bg-white rounded-xl shadow-sm p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#7C9A82]/15 text-[#4D6452] font-bold flex items-center justify-center text-sm">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-sm">{currentUser.fullName}</h3>
              <p className="text-xs text-slate-500">{currentUser.department || "Mahasiswa"} • {currentUser.institution}</p>
            </div>
          </div>

          <Button className="bg-[#5F7A65] hover:bg-[#4D6452] text-white text-xs font-medium rounded-lg gap-2 shadow-sm">
            <Wand2 className="w-3.5 h-3.5" /> Analisis Ulang CV Kamu
          </Button>
        </div>

        <div className="pt-3 border-t border-slate-100 space-y-2">
          <span className="text-xs font-semibold text-slate-500 block">
            Skill Dideteksi AI dari CV Kamu:
          </span>
          <div className="flex flex-wrap gap-1.5">
            {userSkills.map((skill, idx) => (
              <span key={idx} className="text-xs font-medium bg-[#7C9A82]/10 text-[#4D6452] px-3 py-1 rounded-full border border-[#7C9A82]/20">
                ✓ {skill}
              </span>
            ))}
          </div>
        </div>
      </Card>

      {/* DAFTAR HASIL REKOMENDASI AI */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-[#5F7A65]" /> Rekomendasi Teratas Buat Kamu
            </h2>
            <p className="text-xs text-slate-500">Diurutkan berdasarkan persentase kecocokan kualifikasi teratas.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {matchedProjects.map((project) => {
            const isResearch = project.category === "RESEARCH"
            return (
              <Card key={project.id} className="border-slate-200/90 shadow-sm hover:shadow-md transition-all bg-white rounded-xl overflow-hidden flex flex-col justify-between">
                <CardHeader className="space-y-3 pb-3">
                  <div className="flex justify-between items-center">
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#7C9A82]/15 text-[#4D6452] flex items-center gap-1">
                      {isResearch ? <BookOpen className="w-3 h-3" /> : <Trophy className="w-3 h-3" />}
                      {isResearch ? "Riset Dosen" : "Tim Lomba"}
                    </span>

                    {/* MATCH SCORE BADGE */}
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      <Sparkles className="w-3 h-3 text-emerald-600" /> {project.matchScore}% Match
                    </span>
                  </div>

                  <CardTitle className="text-base font-bold text-slate-900 leading-snug">
                    {project.title}
                  </CardTitle>

                  <CardDescription className="text-xs text-slate-500">
                    {isResearch ? "Dosen: " : "Ketua: "} {project.author.fullName} • <span className="text-slate-400">{project.author.institution}</span>
                  </CardDescription>
                </CardHeader>

                <CardContent className="space-y-3 text-xs text-slate-600 pb-4">
                  <p className="line-clamp-2 leading-relaxed">{project.description}</p>

                  {/* ANALISIS KECOCOKAN AI */}
                  <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 space-y-1">
                    <span className="font-bold text-slate-700 text-[11px] block flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#5F7A65]" /> Analisis AI Matcher:
                    </span>
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      {project.matchedSkills.length > 0
                        ? `Profil kamu memiliki skill ${project.matchedSkills.join(", ")} yang langsung memenuhi kriteria projek ini.`
                        : "Latar belakang studi kamu berpotensi kuat untuk beradaptasi dengan kebutuhan projek ini."}
                    </p>
                  </div>

                  <div className="space-y-1 pt-1">
                    <span className="text-[10px] font-semibold text-slate-400 uppercase">Skill Dicari:</span>
                    <div className="flex flex-wrap gap-1">
                      {project.requirements.map((req, idx) => (
                        <span key={idx} className="text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded">
                          {req}
                        </span>
                      ))}
                    </div>
                  </div>
                </CardContent>

                <div className="p-4 pt-0">
                  <Button className="w-full bg-[#5F7A65] hover:bg-[#4D6452] text-white text-xs font-medium rounded-lg gap-1.5 shadow-sm shadow-[#5F7A65]/20">
                    {isResearch ? "Lamar Riset" : "Gabung Tim"} <ArrowUpRight className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </Card>
            )
          })}
        </div>
      </div>
    </div>
  )
}