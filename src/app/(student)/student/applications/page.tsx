import React from "react"
import Link from "next/link"
import { db } from "@/lib/db"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { BookOpen, Trophy, Sparkles, Clock, CheckCircle2, XCircle, ArrowRight, FolderSearch } from "lucide-react"

export default async function StudentApplicationsPage() {
  // Simulasi user yang sedang login (Menggunakan Mahasiswa Fiksi Rian Pratama)
  const currentUser = await db.user.findFirst({
    where: { email: "rian.pratama@student.ac.id" },
  })

  if (!currentUser) {
    return <div className="p-8 text-center text-slate-500">User tidak ditemukan. Silakan jalankan seed data.</div>
  }

  // Ambil semua lamaran milik user ini
  const userApplications = await db.application.findMany({
    where: {
      applicantId: currentUser.id,
    },
    include: {
      project: {
        include: {
          author: {
            select: {
              fullName: true,
              institution: true,
            },
          },
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  })

  // Helper untuk rendering badge status dynamic
  const renderStatusBadge = (status: string) => {
    switch (status) {
      case "ACCEPTED":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle2 className="w-3.5 h-3.5" /> Diterima dalam Tim
          </span>
        )
      case "REJECTED":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
            <XCircle className="w-3.5 h-3.5" /> Belum Berhasil
          </span>
        )
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
            <Clock className="w-3.5 h-3.5" /> Menunggu Review
          </span>
        )
    }
  }

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8 w-full">
      {/* HEADER */}
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Lamaran Saya</h1>
        <p className="text-xs text-slate-500">
          Pantau progres dan status riwayat lamaran riset akademik serta tim lomba yang telah kamu kirimkan.
        </p>
      </div>

      {/* JIKA KOSONG (EMPTY STATE) */}
      {userApplications.length === 0 ? (
        <Card className="border-dashed border-2 border-slate-200 p-12 text-center bg-white rounded-2xl space-y-4">
          <div className="w-16 h-16 bg-[#7C9A82]/10 rounded-2xl flex items-center justify-center mx-auto text-[#5F7A65]">
            <FolderSearch className="w-8 h-8" />
          </div>
          <div className="space-y-1 max-w-sm mx-auto">
            <h3 className="font-bold text-slate-900 text-base">Belum Ada Lamaran Terkirim</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Kamu belum melamar ke riset dosen atau tim lomba manapun. Mulai eksplorasi lowongan yang sesuai dengan skill kamu!
            </p>
          </div>
          <div className="pt-2 flex justify-center gap-3">
            <Link href="/student/research">
              <Button className="bg-[#5F7A65] hover:bg-[#4D6452] text-white text-xs font-medium rounded-lg gap-2 shadow-sm">
                Cari Riset <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
            <Link href="/student/competitions">
              <Button variant="outline" className="border-slate-200 text-slate-700 text-xs font-medium rounded-lg">
                Cari Tim Lomba
              </Button>
            </Link>
          </div>
        </Card>
      ) : (
        /* DAFTAR LAMARAN (TERISI) */
        <div className="space-y-4">
          {userApplications.map((app) => {
            const isResearch = app.project.category === "RESEARCH"
            return (
              <Card key={app.id} className="border-slate-200/90 shadow-sm hover:shadow-md transition-all bg-white rounded-xl overflow-hidden">
                <CardHeader className="pb-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#7C9A82]/15 text-[#4D6452] flex items-center gap-1">
                        {isResearch ? <BookOpen className="w-3 h-3" /> : <Trophy className="w-3 h-3" />}
                        {isResearch ? "Riset Dosen" : "Tim Lomba"}
                      </span>
                      <span className="text-xs text-slate-400">• Melamar pada {new Date(app.createdAt).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}</span>
                    </div>
                    {renderStatusBadge(app.status)}
                  </div>

                  <CardTitle className="text-base font-bold text-slate-900 pt-2">
                    {app.project.title}
                  </CardTitle>

                  <CardDescription className="text-xs text-slate-500">
                    {isResearch ? "Dosen Peneliti: " : "Ketua Tim: "} {app.project.author.fullName} • <span className="text-slate-400">{app.project.author.institution}</span>
                  </CardDescription>
                </CardHeader>

                <CardContent className="space-y-3 text-xs pt-1 border-t border-slate-100">
                  {/* AI MATCH SCORE & REASON */}
                  {app.matchScore && (
                    <div className="bg-[#7C9A82]/5 p-3 rounded-lg border border-[#7C9A82]/20 flex items-start gap-3">
                      <Sparkles className="w-4 h-4 text-[#5F7A65] shrink-0 mt-0.5" />
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900">AI Match Score: {app.matchScore}%</span>
                        </div>
                        <p className="text-slate-600 leading-relaxed text-[11px]">
                          {app.matchReason}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* CATATAN PELAMAR */}
                  {app.coverNote && (
                    <div className="text-slate-600 bg-slate-50 p-3 rounded-lg">
                      <span className="font-semibold text-slate-700 block mb-0.5">Catatan Lamaran Kamu:</span>
                      <p className="italic text-slate-500">"{app.coverNote}"</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}