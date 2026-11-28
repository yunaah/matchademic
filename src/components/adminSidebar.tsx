"use client"

import React, { useState, useRef, useEffect } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { MatchAdemicIcon } from "@/components/MatchAdemicLogo"
import {
  LayoutGrid,
  UserCheck,
  FolderKanban,
  Users,
  Settings,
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
  const [menuOpen, setMenuOpen] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)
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
    if (loggingOut) return
    setLoggingOut(true)
    setMenuOpen(false)

    try {
      await fetch("/api/auth/logout", { method: "POST" })
    } catch {
      // Tetap lanjutkan redirect
    }

    window.location.href = "/login"
  }

  const initials = userName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()

  return (
    <aside className="w-64 bg-white border-r border-slate-200 hidden md:flex flex-col justify-between p-5 h-screen sticky top-0">
      <div className="space-y-8">
        {/* Logo MatchAdemic */}
        <Link href="/" className="flex items-center gap-3 px-1 group">
          <div className="w-10 h-10 rounded-xl bg-[#5F7A65]/10 border border-[#5F7A65]/20 flex items-center justify-center shrink-0 group-hover:bg-[#5F7A65]/15 transition-colors">
            <MatchAdemicIcon className="w-7 h-6" />
          </div>
          <div>
            <h2 className="font-bold text-lg tracking-tight text-slate-900 leading-none">
              MatchAdemic
            </h2>
            <span className="text-[10px] text-[#5F7A65] font-semibold tracking-wider uppercase">
              Portal Admin
            </span>
          </div>
        </Link>

        {/* NAVIGATION */}
        <nav className="space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = pathname.startsWith(item.matchPrefix)

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
                  isActive
                    ? "bg-[#5F7A65] text-white shadow-sm shadow-[#5F7A65]/15"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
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

      {/* USER PROFILE, PENGATURAN AKUN & LOGOUT */}
      <div className="pt-3 border-t border-slate-200/70 relative" ref={menuRef}>
        {menuOpen && (
          <div className="absolute bottom-full left-0 right-0 mb-2 bg-white border border-slate-200 rounded-xl shadow-lg p-1.5 z-50 animate-in fade-in slide-in-from-bottom-2 duration-150">
            <Link
              href="/settings"
              onClick={() => setMenuOpen(false)}
              className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-[#5F7A65] rounded-lg transition-colors"
            >
              <Settings className="w-3.5 h-3.5 text-[#5F7A65]" />
              <span>Pengaturan Akun</span>
            </Link>

            <div className="my-1 border-t border-slate-100" />

            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{loggingOut ? "Keluar..." : "Keluar (Log Out)"}</span>
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          className="w-full flex items-center justify-between gap-2 p-2.5 rounded-xl hover:bg-slate-100 transition-colors text-left cursor-pointer"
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