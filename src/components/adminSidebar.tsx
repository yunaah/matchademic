"use client"

import React, { useState, useRef, useEffect } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  GraduationCap,
  LayoutGrid,
  UserCheck,
  FolderKanban,
  Users,
  LogOut,
  ChevronsUpDown,
} from "lucide-react"

interface AdminSidebarProps {
  userName?: string
  userRole?: string
  pendingLecturerCount?: number
}

export function AdminSidebar({
  userName = "Administrator",
  userRole = "Admin Sistem",
  pendingLecturerCount = 0,
}: AdminSidebarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const navItems = [
    {
      href: "/admin/dashboard",
      label: "Dashboard",
      icon: LayoutGrid,
      badge: null,
      matchPrefix: "/admin/dashboard",
    },
    {
      href: "/admin/lecturers",
      label: "Verifikasi Dosen",
      icon: UserCheck,
      badge: pendingLecturerCount > 0 ? pendingLecturerCount : null,
      matchPrefix: "/admin/lecturers",
    },
    {
      href: "/admin/projects",
      label: "Moderasi Proyek",
      icon: FolderKanban,
      badge: null,
      matchPrefix: "/admin/projects",
    },
    {
      href: "/admin/users",
      label: "Kelola Pengguna",
      icon: Users,
      badge: null,
      matchPrefix: "/admin/users",
    },
  ]

  async function handleLogout() {
    try {
      await fetch("/api/auth/logout", { method: "POST" })
    } finally {
      router.push("/login")
      router.refresh()
    }
  }

  const initials = userName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()

  return (
    <aside className="w-60 bg-[#FAF9F6] border-r border-slate-200/70 min-h-screen flex flex-col justify-between shrink-0 sticky top-0 h-screen">
      <div>
        {/* LOGO SELARA DENGAN PORTAL DOSEN & MAHASISWA */}
        <div className="px-5 pt-6 pb-5">
          <Link href="/admin/dashboard" className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#5F7A65] text-white flex items-center justify-center shadow-sm shadow-[#5F7A65]/20 shrink-0">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-slate-900 tracking-tight text-base block leading-tight">
                MatchAdemic
              </span>
              <span className="text-[10px] font-medium uppercase tracking-widest text-slate-400 block">
                PORTAL ADMIN
              </span>
            </div>
          </Link>
        </div>

        {/* NAVIGATION */}
        <nav className="px-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = pathname.startsWith(item.matchPrefix)

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all ${
                  isActive
                    ? "bg-[#5F7A65] text-white shadow-sm shadow-[#5F7A65]/15"
                    : "text-slate-600 hover:bg-slate-200/50 hover:text-slate-900"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? "text-white" : "text-slate-400"
                    }`}
                  />
                  {item.label}
                </span>

                {item.badge !== null && (
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      isActive
                        ? "bg-white text-[#5F7A65]"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            )
          })}
        </nav>
      </div>

      {/* USER PROFILE & LOGOUT */}
      <div className="p-3 border-t border-slate-200/70 relative" ref={menuRef}>
        {menuOpen && (
          <div className="absolute bottom-16 left-3 right-3 bg-white border border-slate-200 rounded-xl shadow-lg p-1.5 z-50 animate-in fade-in slide-in-from-bottom-2 duration-150">
            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" /> Keluar dari Akun
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          className="w-full flex items-center justify-between gap-2 p-2 rounded-xl hover:bg-slate-200/50 transition-colors text-left cursor-pointer"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full bg-[#5F7A65] text-white font-bold text-xs flex items-center justify-center shrink-0">
              {initials}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-900 truncate">{userName}</p>
              <p className="text-[10px] text-slate-500 truncate">{userRole}</p>
            </div>
          </div>
          <ChevronsUpDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
        </button>
      </div>
    </aside>
  )
}