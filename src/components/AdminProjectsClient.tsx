"use client"

import React, { useState, useMemo } from "react"
import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Search,
  Microscope,
  Trophy,
  ArrowRight,
  Users,
  X,
} from "lucide-react"

interface ProjectItem {
  id: string
  title: string
  description: string
  category: "RESEARCH" | "COMPETITION"
  status: string
  maxApplicants: number
  applicationsCount: number
  authorName: string
}

export function AdminProjectsClient({
  projects,
}: {
  projects: ProjectItem[]
}) {
  const [category, setCategory] = useState<"ALL" | "RESEARCH" | "COMPETITION">("ALL")
  const [query, setQuery] = useState("")

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return projects.filter((p) => {
      const matchesCat = category === "ALL" || p.category === category
      const matchesQuery =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.authorName.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
      return matchesCat && matchesQuery
    })
  }, [projects, category, query])

  return (
    <div className="space-y-6">
      {/* FILTER & REALTIME SEARCH */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-white p-4 rounded-2xl border border-slate-200/90 shadow-sm">
        <div className="flex items-center gap-1.5 flex-wrap">
          <Button
            type="button"
            size="sm"
            variant={category === "ALL" ? "default" : "outline"}
            onClick={() => setCategory("ALL")}
            className={`text-xs h-8 rounded-lg cursor-pointer ${
              category === "ALL"
                ? "bg-[#5F7A65] hover:bg-[#4D6452] text-white"
                : "border-slate-200 text-slate-600"
            }`}
          >
            Semua ({projects.length})
          </Button>
          <Button
            type="button"
            size="sm"
            variant={category === "RESEARCH" ? "default" : "outline"}
            onClick={() => setCategory("RESEARCH")}
            className={`text-xs h-8 rounded-lg cursor-pointer ${
              category === "RESEARCH"
                ? "bg-[#5F7A65] hover:bg-[#4D6452] text-white"
                : "border-slate-200 text-slate-600"
            }`}
          >
            Riset Dosen ({projects.filter((p) => p.category === "RESEARCH").length})
          </Button>
          <Button
            type="button"
            size="sm"
            variant={category === "COMPETITION" ? "default" : "outline"}
            onClick={() => setCategory("COMPETITION")}
            className={`text-xs h-8 rounded-lg cursor-pointer ${
              category === "COMPETITION"
                ? "bg-[#5F7A65] hover:bg-[#4D6452] text-white"
                : "border-slate-200 text-slate-600"
            }`}
          >
            Tim Lomba ({projects.filter((p) => p.category === "COMPETITION").length})
          </Button>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari judul atau pembuat..."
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

      {/* DAFTAR PROYEK */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <Card className="border-slate-200 bg-white rounded-2xl p-10 text-center space-y-2">
            <p className="text-xs text-slate-500">
              Tidak ada proyek yang sesuai pencarian{query ? ` "${query}"` : ""}.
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
          filtered.map((proj) => (
            <Card key={proj.id} className="border-slate-200/90 bg-white rounded-xl shadow-sm">
              <CardContent className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1.5 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    {proj.category === "RESEARCH" ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-[#7C9A82]/15 text-[#4D6452]">
                        <Microscope className="w-3 h-3" /> Riset Dosen
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200/60">
                        <Trophy className="w-3 h-3" /> Tim Lomba
                      </span>
                    )}

                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                        proj.status === "OPEN"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {proj.status}
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-slate-900">{proj.title}</h3>
                  <p className="text-xs text-slate-500 line-clamp-1">{proj.description}</p>
                  <p className="text-[11px] text-slate-500 flex items-center gap-3 pt-0.5">
                    <span>
                      Pembuat: <strong className="text-slate-700">{proj.authorName}</strong>
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="w-3 h-3" /> {proj.applicationsCount}/{proj.maxApplicants} Pelamar
                    </span>
                  </p>
                </div>

                <div className="shrink-0">
                  <Link href={`/admin/projects/${proj.id}`}>
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-xs h-8 px-3.5 border-slate-200 text-slate-700 hover:border-[#5F7A65] hover:text-[#5F7A65] rounded-lg gap-1.5 cursor-pointer"
                    >
                      Inspeksi Detail <ArrowRight className="w-3.5 h-3.5" />
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}