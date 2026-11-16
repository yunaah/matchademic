import React from "react"
import { db } from "@/lib/db"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { 
  Users, 
  Sparkles, 
  CheckCircle2, 
  XCircle, 
  FileText, 
  GraduationCap, 
  BookOpen, 
  Clock 
} from "lucide-react"

interface Props {
  searchParams: { status?: string }
}

export default async function LecturerApplicantsPage({ searchParams }: Props) {
  // Ambil user dosen yang sedang login (Dr. Aris Setyawan)
  const currentLecturer = await db.user.findFirst({
    where: { 
      role: "LECTURER" 
    },
  })

  if (!currentLecturer) {
    return <div className="p-8 text-center text-slate-500">Data dosen tidak ditemukan.</div>
  }

  // Filter lamaran berdasarkan query URL (jika status=ACCEPTED, tampilkan yang ACCEPTED saja)
  const applicationFilter = searchParams.status ? { status: searchParams.status } : {}

  // Ambil riset dosen beserta mahasiswa yang melamar
  const myResearchProjects = await db.project.findMany({
    where: {
      authorId: currentLecturer.id,
      category: "RESEARCH",
    },
    include: {
      applications: {
        include: {
          applicant: {
            include: {
              studentProfile: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      },
    },
  })

  // Hitung total pelamar dari seluruh projek riset dosen
  const totalApplicantsCount = myResearchProjects.reduce((acc, p) => acc + p.applications.length, 0)

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8 w-full">
      {/* HEADER */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
          <Users className="w-6 h-6 text-[#5F7A65]" /> Seleksi Asisten Riset & Peneliti
        </h1>
        <p className="text-xs text-slate-500">
          Tinjau kualifikasi dan rekomendasi kecocokan AI untuk mahasiswa yang melamar ke projek riset Anda.
        </p>
      </div>

      {/* JIKA BELUM ADA PELAMAR ATAU BELUM BUAT RISET */}
      {totalApplicantsCount === 0 ? (
        <Card className="border-dashed border-2 border-slate-200 p-12 text-center bg-white rounded-2xl space-y-3">
          <div className="w-16 h-16 bg-[#7C9A82]/10 text-[#5F7A65] rounded-2xl flex items-center justify-center mx-auto">
            <Users className="w-8 h-8" />
          </div>
          <div className="space-y-1 max-w-md mx-auto">
            <h3 className="font-bold text-slate-900 text-base">Belum Ada Pelamar Masuk</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Belum ada mahasiswa yang mengajukan lamaran untuk topik riset Anda saat ini.
            </p>
          </div>
        </Card>
      ) : (
        /* DAFTAR RISET & PELAMARNYA */
        <div className="space-y-8">
          {myResearchProjects.map((project) => (
            <Card key={project.id} className="border-slate-200/90 shadow-sm bg-white rounded-xl overflow-hidden">
              <CardHeader className="bg-slate-50/50 border-b border-slate-100">
                <div className="flex justify-between items-center">
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#7C9A82]/15 text-[#4D6452] flex items-center gap-1">
                    <BookOpen className="w-3 h-3" /> Topik Riset
                  </span>
                  <span className="text-xs text-slate-500 font-medium">
                    {project.applications.length} Pelamar Masuk (Kuota: {project.maxApplicants})
                  </span>
                </div>
                <CardTitle className="text-lg font-bold text-slate-900 pt-1">
                  {project.title}
                </CardTitle>
                <CardDescription className="text-xs text-slate-500">
                  {project.description}
                </CardDescription>
              </CardHeader>

              <CardContent className="p-6 space-y-4">
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Daftar Pelamar ({project.applications.length})
                </h4>

                {project.applications.length === 0 ? (
                  <p className="text-xs text-slate-400 italic py-2">Belum ada pelamar untuk judul riset ini.</p>
                ) : (
                  <div className="space-y-4">
                    {project.applications.map((app) => (
                      <div
                        key={app.id}
                        className="p-4 rounded-xl border border-slate-200 hover:border-[#7C9A82]/50 transition-all bg-white space-y-3"
                      >
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-[#7C9A82]/15 text-[#4D6452] font-bold flex items-center justify-center text-sm shrink-0">
                              {app.applicant.fullName.charAt(0)}
                            </div>
                            <div>
                              <h5 className="font-bold text-slate-900 text-sm">{app.applicant.fullName}</h5>
                              <p className="text-xs text-slate-500 flex items-center gap-1">
                                <GraduationCap className="w-3.5 h-3.5" /> {app.applicant.department || "Teknologi Informasi"} • {app.applicant.institution}
                              </p>
                            </div>
                          </div>

                          {/* STATUS OR AI MATCH BADGE */}
                          <div className="flex items-center gap-2">
                            {app.matchScore && (
                              <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
                                <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                                {app.matchScore}% Match
                              </div>
                            )}

                            {app.status === "ACCEPTED" && (
                              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800">
                                ✓ Diterima
                              </span>
                            )}
                            {app.status === "REJECTED" && (
                              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-rose-100 text-rose-800">
                                ✕ Ditolak
                              </span>
                            )}
                          </div>
                        </div>

                        {/* RINGKASAN SKILL DARI CV MAHASISWA */}
                        {app.applicant.studentProfile?.parsedSkills && (
                          <div className="space-y-1">
                            <span className="text-[10px] font-semibold text-slate-400 uppercase">Skill Utama Mahasiswa:</span>
                            <div className="flex flex-wrap gap-1">
                              {app.applicant.studentProfile.parsedSkills.map((skill, i) => (
                                <span key={i} className="text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded">
                                  {skill}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* ANALISIS AI MATCH REASON */}
                        {app.matchReason && (
                          <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                            <strong className="text-[#5F7A65]">Analisis AI Matcher:</strong> {app.matchReason}
                          </p>
                        )}

                        {/* AKSI DOSEN (CEK CV, TERIMA, TOLAK) */}
                        <div className="pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100">
                          <Button variant="outline" size="sm" className="text-xs gap-1.5 border-slate-200 text-slate-600 rounded-lg">
                            <FileText className="w-3.5 h-3.5" /> Cek CV Pelamar
                          </Button>

                          <div className="flex gap-2">
                            <Button size="sm" variant="outline" className="text-xs text-rose-600 hover:bg-rose-50 border-rose-200 rounded-lg gap-1">
                              <XCircle className="w-3.5 h-3.5" /> Tolak
                            </Button>
                            <Button size="sm" className="text-xs bg-[#5F7A65] hover:bg-[#4D6452] text-white rounded-lg gap-1 shadow-sm">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Terima Asisten
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}