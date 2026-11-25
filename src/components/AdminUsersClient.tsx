"use client"

import React, { useState, useMemo } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { AdminManageUserButton } from "@/components/AdminFeedback"
import { Search, FileText, X } from "lucide-react"

interface UserItem {
  id: string
  fullName: string
  email: string
  role: "STUDENT" | "LECTURER" | "ADMIN"
  department: string | null
  nim: string | null
  gpa: number | null
  hasResume: boolean
}

export function AdminUsersClient({
  users,
  currentAdminId,
  changeRoleAction,
  deleteUserAction,
}: {
  users: UserItem[]
  currentAdminId: string
  changeRoleAction: (formData: FormData) => Promise<void>
  deleteUserAction: (formData: FormData) => Promise<void>
}) {
  const [role, setRole] = useState<"ALL" | "STUDENT" | "LECTURER" | "ADMIN">("ALL")
  const [query, setQuery] = useState("")

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return users.filter((u) => {
      const matchesRole = role === "ALL" || u.role === role
      const matchesQuery =
        !q ||
        u.fullName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.nim && u.nim.toLowerCase().includes(q)) ||
        (u.department && u.department.toLowerCase().includes(q))
      return matchesRole && matchesQuery
    })
  }, [users, role, query])

  return (
    <div className="space-y-6">
      {/* FILTER & REALTIME SEARCH */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-white p-4 rounded-2xl border border-slate-200/90 shadow-sm">
        <div className="flex items-center gap-1.5 flex-wrap">
          {[
            { key: "ALL" as const, label: `Semua (${users.length})` },
            {
              key: "STUDENT" as const,
              label: `Mahasiswa (${users.filter((u) => u.role === "STUDENT").length})`,
            },
            {
              key: "LECTURER" as const,
              label: `Dosen (${users.filter((u) => u.role === "LECTURER").length})`,
            },
            {
              key: "ADMIN" as const,
              label: `Admin (${users.filter((u) => u.role === "ADMIN").length})`,
            },
          ].map((tab) => (
            <Button
              key={tab.key}
              type="button"
              size="sm"
              variant={role === tab.key ? "default" : "outline"}
              onClick={() => setRole(tab.key)}
              className={`text-xs h-8 rounded-lg cursor-pointer ${
                role === tab.key
                  ? "bg-[#5F7A65] hover:bg-[#4D6452] text-white"
                  : "border-slate-200 text-slate-600"
              }`}
            >
              {tab.label}
            </Button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama, NIM, email..."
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

      {/* DAFTAR PENGGUNA */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <Card className="border-slate-200 bg-white rounded-2xl p-10 text-center space-y-2">
            <p className="text-xs text-slate-500">
              Tidak ada pengguna yang cocok{query ? ` dengan pencarian "${query}"` : ""}.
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
          filtered.map((user) => (
            <Card key={user.id} className="border-slate-200/90 bg-white rounded-xl shadow-sm">
              <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-10 h-10 rounded-full bg-[#7C9A82]/15 text-[#4D6452] font-bold text-xs flex items-center justify-center shrink-0">
                    {user.fullName.slice(0, 2).toUpperCase()}
                  </div>

                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-xs font-bold text-slate-900">{user.fullName}</p>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                          user.role === "ADMIN"
                            ? "bg-indigo-50 text-indigo-700 border border-indigo-200"
                            : user.role === "LECTURER"
                            ? "bg-amber-50 text-amber-700 border border-amber-200"
                            : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        }`}
                      >
                        {user.role}
                      </span>

                      {user.role === "STUDENT" && user.hasResume && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full bg-sky-50 text-sky-700">
                          <FileText className="w-2.5 h-2.5" /> CV Tersedia
                        </span>
                      )}
                    </div>

                    <p className="text-[11px] text-slate-500 truncate">
                      {user.email}
                      {user.nim ? ` • NIM: ${user.nim}` : ""}
                      {user.gpa ? ` • IPK: ${user.gpa.toFixed(2)}` : ""}
                      {user.department ? ` • ${user.department}` : ""}
                    </p>
                  </div>
                </div>

                <div className="shrink-0">
                  <AdminManageUserButton
                    userId={user.id}
                    userName={user.fullName}
                    currentRole={user.role}
                    isSelf={user.id === currentAdminId}
                    changeRoleAction={changeRoleAction}
                    deleteUserAction={deleteUserAction}
                  />
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}