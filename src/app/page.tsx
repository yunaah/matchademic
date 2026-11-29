import React from "react"
import Link from "next/link"
import { db } from "@/lib/db"
import { unstable_cache } from "next/cache"
import { getCurrentUser } from "@/lib/auth"
import { MatchAdemicLogo } from "@/components/MatchAdemicLogo"
import {
  ArrowRight,
  Sparkles,
  BookOpen,
  Trophy,
  FileCheck2,
  Users,
  ShieldCheck,
  CheckCircle2,
  LayoutDashboard,
} from "lucide-react"

export const dynamic = "force-dynamic"

const getCachedLandingStats = unstable_cache(
  async () => {
    const [openProjectsCount, verifiedLecturersCount, studentsCount] =
      await Promise.all([
        db.project.count({ where: { status: "OPEN" } }),
        db.lecturerProfile.count({ where: { isVerified: true } }),
        db.user.count({ where: { role: "STUDENT" } }),
      ])

    return {
      openProjectsCount,
      verifiedLecturersCount,
      studentsCount,
    }
  },
  ["landing-page-stats"],
  { revalidate: 60 }
)

export default async function LandingPage() {
  let currentUser = null
  let openProjectsCount = 0
  let verifiedLecturersCount = 0
  let studentsCount = 0

  try {
    currentUser = await getCurrentUser()
    openProjectsCount = await db.project.count({ where: { status: "OPEN" } })
    verifiedLecturersCount = await db.lecturerProfile.count({
      where: { isVerified: true },
    })
    studentsCount = await db.user.count({ where: { role: "STUDENT" } })
  } catch (error) {
    console.error("Landing page stats fallback:", error)
  }

  const dashboardHref =
    currentUser?.role === "ADMIN"
      ? "/admin/dashboard"
      : currentUser?.role === "LECTURER"
      ? "/lecturer/dashboard"
      : "/student/dashboard"

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-slate-900 selection:bg-[#5F7A65]/20 selection:text-[#5F7A65]">
      {/* NAVBAR */}
      <header className="sticky top-0 z-40 bg-[#FAF9F6]/85 backdrop-blur-md border-b border-slate-200/70">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="hover:opacity-90 transition-opacity">
            <MatchAdemicLogo size="md" />
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-xs font-semibold text-slate-600">
            <a href="#fitur" className="hover:text-[#5F7A65] transition-colors">
              Fitur Unggulan
            </a>
            <a href="#cara-kerja" className="hover:text-[#5F7A65] transition-colors">
              Cara Kerja
            </a>
            <a href="#peran" className="hover:text-[#5F7A65] transition-colors">
              Peran Pengguna
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            {currentUser ? (
              <Link
                href={dashboardHref}
                className="h-9 px-4 rounded-xl bg-[#5F7A65] hover:bg-[#4D6452] text-white text-xs font-semibold inline-flex items-center gap-2 shadow-sm transition-all"
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                Buka Dashboard
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="h-9 px-4 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-200/60 inline-flex items-center transition-colors"
                >
                  Masuk
                </Link>
                <Link
                  href="/register"
                  className="h-9 px-4 rounded-xl bg-[#5F7A65] hover:bg-[#4D6452] text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-sm transition-all"
                >
                  Daftar <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* HERO SECTION */}
      <section className="relative overflow-hidden pt-14 pb-20 sm:pt-20 sm:pb-28">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#5F7A65]/10 border border-[#5F7A65]/20 text-[#5F7A65] text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              Platform Kolaborasi Riset &amp; Tim Lomba Kampus
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.15]">
              Satukan Potensi Mahasiswa &amp; Dosen dalam{" "}
              <span className="text-[#5F7A65]">Satu Ekosistem Akademik</span>
            </h1>

            <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl mx-auto">
              MatchAdemic memudahkan mahasiswa menemukan proyek riset dosen dan
              rekan satu tim kompetisi lintas disiplin dengan pencocokan keahlian
              otomatis berbasis AI CV-Parser.
            </p>

            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                href={currentUser ? dashboardHref : "/register"}
                className="w-full sm:w-auto h-11 px-6 rounded-xl bg-[#5F7A65] hover:bg-[#4D6452] text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-md shadow-[#5F7A65]/20 transition-all"
              >
                {currentUser ? "Masuk ke Portal Anda" : "Mulai Kolaborasi Sekarang"}
                <ArrowRight className="w-4 h-4" />
              </Link>
              {!currentUser && (
                <Link
                  href="/login"
                  className="w-full sm:w-auto h-11 px-6 rounded-xl bg-white border border-slate-200 hover:border-[#5F7A65] text-slate-700 text-xs sm:text-sm font-semibold inline-flex items-center justify-center transition-all"
                >
                  Sudah Punya Akun? Masuk
                </Link>
              )}
            </div>
          </div>

          {/* LIVE STATS BAR */}
          <div className="mt-14 max-w-4xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white border border-slate-200/80 rounded-2xl p-5 text-center shadow-xs">
              <p className="text-2xl sm:text-3xl font-extrabold text-[#5F7A65]">
                {openProjectsCount}
              </p>
              <p className="text-xs font-medium text-slate-500 mt-1">
                Proyek Riset &amp; Lomba Terbuka
              </p>
            </div>
            <div className="bg-white border border-slate-200/80 rounded-2xl p-5 text-center shadow-xs">
              <p className="text-2xl sm:text-3xl font-extrabold text-[#5F7A65]">
                {verifiedLecturersCount}
              </p>
              <p className="text-xs font-medium text-slate-500 mt-1">
                Dosen Pembimbing Terverifikasi
              </p>
            </div>
            <div className="bg-white border border-slate-200/80 rounded-2xl p-5 text-center shadow-xs">
              <p className="text-2xl sm:text-3xl font-extrabold text-[#5F7A65]">
                {studentsCount}
              </p>
              <p className="text-xs font-medium text-slate-500 mt-1">
                Talenta Mahasiswa Terdaftar
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FITUR UNGGULAN */}
      <section id="fitur" className="py-16 sm:py-24 bg-white border-y border-slate-200/70">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-2.5">
            <p className="text-xs font-bold uppercase tracking-wider text-[#5F7A65]">
              Mengapa MatchAdemic?
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Dirancang Khusus untuk Ritme Kolaborasi Kampus
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Tidak perlu lagi mencari anggota tim lewat broadcast grup yang tenggelam.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl bg-[#FAF9F6] border border-slate-200/80 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#5F7A65]/15 text-[#5F7A65] flex items-center justify-center">
                <BookOpen className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">
                Asistensi Riset Dosen
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Dosen terverifikasi dapat membuka rekrutmen asisten penelitian atau
                hibah dengan kualifikasi skill dan kuota yang otomatis tertutup saat penuh.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#FAF9F6] border border-slate-200/80 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#5F7A65]/15 text-[#5F7A65] flex items-center justify-center">
                <Trophy className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">
                Pencarian Tim Kompetisi
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Mahasiswa dapat membentuk tim lomba (PKM, Gemastik, Business Plan,
                Hackathon) dan menyaring rekan setim berdasarkan keahlian maupun label ramah pemula.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#FAF9F6] border border-slate-200/80 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#5F7A65]/15 text-[#5F7A65] flex items-center justify-center">
                <FileCheck2 className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">
                AI CV-Parser &amp; Match Score
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Unggah CV PDF satu kali—sistem otomatis mengekstrak daftar keahlian
                dan menghitung persentase kecocokan saat kamu melamar dengan 1 klik.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CARA KERJA */}
      <section id="cara-kerja" className="py-16 sm:py-24">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-2.5">
            <p className="text-xs font-bold uppercase tracking-wider text-[#5F7A65]">
              Alur Sederhana
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Mulai dalam 3 Langkah Cepat
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                step: "01",
                title: "Daftar dengan Akun Google",
                desc: "Pilih peran sebagai Mahasiswa atau Dosen. Akun dosen akan divalidasi oleh Admin kampus demi menjaga kredibilitas proyek.",
              },
              {
                step: "02",
                title: "Lengkapi Profil & Unggah CV",
                desc: "Mahasiswa mengunggah CV PDF untuk diekstrak skill-nya secara otomatis, sementara Dosen melengkapi NIDN/NIP dan bidang keilmuan.",
              },
              {
                step: "03",
                title: "Lamar atau Buka Proyek",
                desc: "Lamar proyek dengan 1 klik beserta skor kecocokan AI, atau publikasikan lowongan riset/tim lomba Anda sendiri.",
              },
            ].map((item) => (
              <div
                key={item.step}
                className="bg-white border border-slate-200/80 rounded-2xl p-6 space-y-3 shadow-xs"
              >
                <span className="inline-block text-xs font-extrabold px-2.5 py-1 rounded-lg bg-[#5F7A65] text-white">
                  Langkah {item.step}
                </span>
                <h3 className="text-base font-bold text-slate-900">{item.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PERAN PENGGUNA */}
      <section id="peran" className="py-16 sm:py-20 bg-white border-t border-slate-200/70">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-7 rounded-2xl border border-slate-200 bg-[#FAF9F6] space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-[#5F7A65]">
              <Users className="w-4 h-4" /> UNTUK MAHASISWA
            </div>
            <h3 className="text-lg font-bold text-slate-900">
              Bangun Portofolio Riset &amp; Prestasi Lomba
            </h3>
            <ul className="space-y-2.5 text-xs text-slate-600">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#5F7A65] shrink-0" />
                Ekstraksi skill otomatis dari CV PDF tanpa input manual berulang
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#5F7A65] shrink-0" />
                Filter proyek ramah pemula untuk mahasiswa tingkat awal
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#5F7A65] shrink-0" />
                Pantau status lamaran secara real-time di satu dasbor
              </li>
            </ul>
          </div>

          <div className="p-7 rounded-2xl border border-slate-200 bg-[#FAF9F6] space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-[#5F7A65]">
              <ShieldCheck className="w-4 h-4" /> UNTUK DOSEN PEMBIMBING
            </div>
            <h3 className="text-lg font-bold text-slate-900">
              Temukan Asisten Riset yang Tepat Sasaran
            </h3>
            <ul className="space-y-2.5 text-xs text-slate-600">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#5F7A65] shrink-0" />
                Lencana dosen terverifikasi untuk meningkatkan kepercayaan pelamar
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#5F7A65] shrink-0" />
                Lihat ringkasan CV, IPK, dan skor kecocokan AI tiap pelamar
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#5F7A65] shrink-0" />
                Kuota rekrutmen otomatis ditutup begitu jumlah anggota terpenuhi
              </li>
            </ul>
          </div>
        </div>

        {/* CTA FOOTER BANNER */}
        <div className="max-w-5xl mx-auto px-4 sm:px-6 mt-14">
          <div className="rounded-3xl bg-[#5F7A65] p-8 sm:p-10 text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-lg shadow-[#5F7A65]/20">
            <div className="space-y-1.5 text-center md:text-left">
              <h3 className="text-xl sm:text-2xl font-bold">
                Siap Memulai Proyek Akademik Berikutnya?
              </h3>
              <p className="text-xs sm:text-sm text-white/85">
                Gabung bersama mahasiswa dan dosen untuk berkolaborasi lebih terarah.
              </p>
            </div>
            <Link
              href={currentUser ? dashboardHref : "/register"}
              className="h-11 px-6 rounded-xl bg-white text-[#5F7A65] hover:bg-slate-100 text-xs sm:text-sm font-bold inline-flex items-center gap-2 shrink-0 transition-colors"
            >
              {currentUser ? "Ke Dashboard" : "Daftar dengan Google"}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="py-8 border-t border-slate-200/80 bg-[#FAF9F6]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <MatchAdemicLogo size="sm" />
          <p className="text-xs text-slate-500">
            © {new Date().getFullYear()} MatchAdemic — Ekosistem Kolaborasi Riset &amp; Kompetisi Kampus.
          </p>
        </div>
      </footer>
    </div>
  )
}