import React from "react"
import Link from "next/link"
import { db } from "@/lib/db"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Users, Trophy, Plus, Sparkles, CheckCircle2, XCircle, FileText, GraduationCap } from "lucide-react"

export default async function TalentRecruitmentPage() {
  // Simulasi user yang sedang login sebagai pembuat tim (Rian Pratama)
  const currentUser = await db.user.findFirst({
    where: { email: "rian.pratama@student.ac.id" },
  })

  if (!currentUser) {
    return <div className="p-8 text-center text-slate-500">User tidak ditemukan. Silakan jalankan seed data.</div>
  }

  // Ambil tim lomba yang pernah diposting oleh user ini beserta daftar pelamarnya
  const myPostedProjects = await db.project.findMany({
    where: {
      authorId: currentUser.id,
      category: "COMPETITION",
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

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8 w-full">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Users className="w-6 h-6 text-[#5F7A65]" /> Seleksi Talenta & Pelamar Tim
          </h1>
          <p className="text-xs text-slate-500">
            Kelola dan seleksi kandidat anggota yang melamar ke tim lomba yang kamu buka.
          </p>
        </div>

        <Button className="bg-[#5F7A65] hover:bg-[#4D6452] text-white text-xs font-medium rounded-lg gap-2 shadow-sm shadow-[#5F7A65]/20">
          <Plus className="w-4 h-4" /> Buat Tim Lomba Baru
        </Button>
      </div>

      {/* STATE 1: JIKA BELUM MEMBUAT TIM LOMBA */}
      {myPostedProjects.length === 0 ? (
        <Card className="border-dashed border-2 border-slate-200 p-12 text-center bg-white rounded-2xl space-y-4">
          <div className="w-16 h-16 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center mx-auto border border-amber-200/60">
            <Trophy className="w-8 h-8" />
          </div>
          <div className="space-y-1 max-w-md mx-auto">
            <h3 className="font-bold text-slate-900 text-base">Kamu Belum Membuka Lowongan Tim</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Halaman ini khusus untuk menyaring pelamar. Buka lowongan tim lomba terlebih dahulu untuk mulai menerima dan menyeleksi kandidat bertalenta!
            </p>
          </div>
          <div className="pt-2">
            <Button className="bg-[#5F7A65] hover:bg-[#4D6452] text-white text-xs font-medium rounded-lg gap-2 shadow-sm">
              <Plus className="w-4 h-4" /> Buat Lowongan Tim Lomba
            </Button>
          </div>
        </Card>
      ) : (
        /* STATE 2: TAMPILKAN TIM LOMBA & DAFTAR PELAMARNYA */
        <div className="space-y-8">
          {myPostedProjects.map((project) => (
            <Card key={project.id} className="border-slate-200/90 shadow-sm bg-white rounded-xl overflow-hidden">
              <CardHeader className="bg-slate-50/50 border-b border-slate-100">
                <div className="flex justify-between items-center">
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200/60">
                    🏆 Tim Lomba Kamu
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
                  <p className="text-xs text-slate-400 italic py-4">Belum ada mahasiswa yang melamar ke tim ini.</p>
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
                                <GraduationCap className="w-3.5 h-3.5" /> {app.applicant.department || "Mahasiswa"} • {app.applicant.institution}
                              </p>
                            </div>
                          </div>

                          {/* AI MATCH SCORE BADGE */}
                          {app.matchScore && (
                            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
                              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                              {app.matchScore}% Match
                            </div>
                          )}
                        </div>

                        {/* RINGKASAN SKILL PELAMAR DARI CV */}
                        {app.applicant.studentProfile?.parsedSkills && (
                          <div className="space-y-1">
                            <span className="text-[10px] font-semibold text-slate-400 uppercase">Skill Dideteksi AI:</span>
                            <div className="flex flex-wrap gap-1">
                              {app.applicant.studentProfile.parsedSkills.map((skill, i) => (
                                <span key={i} className="text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded">
                                  {skill}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* COVER NOTE & AI REASON */}
                        {app.matchReason && (
                          <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                            <strong className="text-[#5F7A65]">Analisis AI:</strong> {app.matchReason}
                          </p>
                        )}

                        {/* AKSI PEREKRUT (CEK CV, TERIMA, TOLAK) */}
                        <div className="pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100">
                          <Button variant="outline" size="sm" className="text-xs gap-1.5 border-slate-200 text-slate-600 rounded-lg">
                            <FileText className="w-3.5 h-3.5" /> Cek CV Pelamar
                          </Button>

                          <div className="flex gap-2">
                            <Button size="sm" variant="outline" className="text-xs text-rose-600 hover:bg-rose-50 border-rose-200 rounded-lg gap-1">
                              <XCircle className="w-3.5 h-3.5" /> Tolak
                            </Button>
                            <Button size="sm" className="text-xs bg-[#5F7A65] hover:bg-[#4D6452] text-white rounded-lg gap-1 shadow-sm">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Terima Anggota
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