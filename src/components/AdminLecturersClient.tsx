"use client"

import React, { useState, useMemo } from "react"
import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Search,
  CheckCircle2,
  Clock,
  Building2,
  ArrowRight,
  FolderKanban,
  X,
} from "lucide-react"

interface LecturerItem {
  id: string
  nip: string | null
  department: string | null
  institution: string | null
  isVerified: boolean
  user: {
    fullName: string
    email: string
    department: string | null
    institution: string
    postedProjectsCount: number
  }
}

export function AdminLecturersClient({
  lecturers,
}: {
  lecturers: LecturerItem[]
}) {
  const [status, setStatus] = useState<"ALL" | "PENDING" | "VERIFIED">("ALL")
  const [query, setQuery] = useState("")

  const pendingTotal = useMemo(
    () => lecturers.filter((l) => !l.isVerified).length,
    [lecturers]
  )
  const verifiedTotal = useMemo(
    () => lecturers.filter((l) => l.isVerified).length,
    [lecturers]
  )

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return lecturers.filter((item) => {
      const matchesStatus =
        status === "ALL" ||
        (status === "PENDING" && !item.isVerified) ||
        (status === "VERIFIED" && item.isVerified)

      const matchesQuery =
        !q ||
        item.user.fullName.toLowerCase().includes(q) ||
        item.user.email.toLowerCase().includes(q) ||
        (item.nip && item.nip.toLowerCase().includes(q)) ||
        (item.department && item.department.toLowerCase().includes(q)) ||
        (item.user.department && item.user.department.toLowerCase().includes(q))

      return matchesStatus && matchesQuery
    })
  }, [lecturers, status, query])

  return (
    <div className="space-y-6">
      {/* FILTER TAB & REALTIME SEARCH */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-white p-4 rounded-2xl border border-slate-200/90 shadow-sm">
        <div className="flex items-center gap-1.5 flex-wrap">
          <Button
            type="button"
            size="sm"
            variant={status === "ALL" ? "default" : "outline"}
            onClick={() => setStatus("ALL")}
            className={`text-xs h-8 rounded-lg cursor-pointer ${
              status === "ALL"
                ? "bg-[#5F7A65] hover:bg-[#4D6452] text-white"
                : "border-slate-200 text-slate-600"
            }`}
          >
            Semua ({lecturers.length})
          </Button>
          <Button
            type="button"
            size="sm"
            variant={status === "PENDING" ? "default" : "outline"}
            onClick={() => setStatus("PENDING")}
            className={`text-xs h-8 rounded-lg cursor-pointer ${
              status === "PENDING"
                ? "bg-amber-600 hover:bg-amber-700 text-white"
                : "border-slate-200 text-slate-600"
            }`}
          >
            Menunggu Verifikasi ({pendingTotal})
          </Button>
          <Button
            type="button"
            size="sm"
            variant={status === "VERIFIED" ? "default" : "outline"}
            onClick={() => setStatus("VERIFIED")}
            className={`text-xs h-8 rounded-lg cursor-pointer ${
              status === "VERIFIED"
                ? "bg-[#5F7A65] hover:bg-[#4D6452] text-white"
                : "border-slate-200 text-slate-600"
            }`}
          >
            Terverifikasi ({verifiedTotal})
          </Button>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama, NIP, email..."
            className="pl-8 pr-8 h-8 text-xs border-slate-200 rounded-lg focus-visible:ring-[#5F7A65]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              aria-label="Hapus pencarian"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* DAFTAR DOSEN */}
      {filtered.length === 0 ? (
        <Card className="border-slate-200 bg-white rounded-2xl p-10 text-center space-y-2">
          <p className="text-xs text-slate-500">
            Tidak ada data dosen yang cocok dengan pencarian &ldquo;{query}&rdquo;.
          </p>
          {query && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setQuery("")}
              className="text-xs h-8 rounded-lg cursor-pointer"
            >
              Reset Pencarian
            </Button>
          )}
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((profile) => {
            const dept = profile.department || profile.user.department || "Fakultas"
            const inst = profile.institution || profile.user.institution

            return (
              <Card
                key={profile.id}
                className={`border transition-all rounded-2xl bg-white shadow-sm ${
                  !profile.isVerified
                    ? "border-amber-200/90 bg-amber-50/15"
                    : "border-slate-200/90"
                }`}
              >
                <CardContent className="p-5 flex flex-col justify-between h-full space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-[#7C9A82]/15 text-[#4D6452] font-bold text-xs flex items-center justify-center shrink-0">
                          {profile.user.fullName.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <h3 className="text-sm font-bold text-slate-900">
                            {profile.user.fullName}
                          </h3>
                          <p className="text-[11px] text-slate-500">{profile.user.email}</p>
                        </div>
                      </div>

                      {profile.isVerified ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 shrink-0">
                          <CheckCircle2 className="w-3 h-3" /> Terverifikasi
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 shrink-0">
                          <Clock className="w-3 h-3" /> Menunggu
                        </span>
                      )}
                    </div>

                    <div className="pt-2 space-y-1 text-xs text-slate-600">
                      <p>
                        <span className="text-slate-400">NIP/NIDN:</span>{" "}
                        <strong className="text-slate-800">
                          {profile.nip || "Belum diisi"}
                        </strong>
                      </p>
                      <p className="flex items-center gap-1.5">
                        <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>
                          {dept} • {inst}
                        </span>
                      </p>
                      <p className="flex items-center gap-1.5">
                        <FolderKanban className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>
                          {profile.user.postedProjectsCount} proyek riset dipublikasikan
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex justify-end">
                    <Link href={`/admin/lecturers/${profile.id}`}>
                      <Button
                        size="sm"
                        className="text-xs h-8 px-3.5 bg-[#5F7A65] hover:bg-[#4D6452] text-white rounded-lg gap-1.5 cursor-pointer"
                      >
                        Lihat Detail &amp; Verifikasi <ArrowRight className="w-3.5 h-3.5" />
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}