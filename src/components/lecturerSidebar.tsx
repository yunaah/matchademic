"use client"

import React, { useState, useRef, useEffect } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { MatchAdemicIcon } from "@/components/MatchAdemicLogo"
import {
  LayoutDashboard,
  Users,
  PlusCircle,
  User,
  Settings,
  LogOut,
  ChevronDown,
  ChevronUp,
} from "lucide-react"

interface LecturerSidebarProps {
  lecturer?: {
    fullName: string
    department?: string | null
    institution?: string | null
  }
}

export function LecturerSidebar({ lecturer }: LecturerSidebarProps) {
  const pathname = usePathname()
  const [menuOpen, setMenuOpen] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  const displayName = lecturer?.fullName || "Dosen Peneliti"
    const subText = lecturer?.department
      ? lecturer.institution
        ? `${lecturer.department} (${lecturer.institution})`
        : lecturer.department
      : lecturer?.institution || "Institusi Belum Diatur"

  const initials =
    displayName
      .split(" ")
      .filter((w) => !w.includes("."))
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase())
      .join("") || "DS"

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  async function handleLogout() {
    if (loggingOut) return
    setLoggingOut(true)
    setMenuOpen(false)

    try {
      await fetch("/api/auth/logout", { method: "POST" })
    } catch {
      // Tetap lanjutkan redirect ke /login
    }

    window.location.href = "/login"
  }

  const navItems = [
    { label: "Dashboard", href: "/lecturer/dashboard", icon: LayoutDashboard },
    { label: "Buat Riset Baru", href: "/lecturer/create-research", icon: PlusCircle },
    { label: "Seleksi Asisten", href: "/lecturer/applicants", icon: Users },
  ]

  return (
    <aside className="w-64 bg-white border-r border-slate-200 hidden md:flex flex-col justify-between p-5 h-screen sticky top-0">
      <div className="space-y-8">
        {/* Logo MatchAdemic Baru */}
        <Link href="/" className="flex items-center gap-3 px-2 group">
          <div className="w-10 h-10 rounded-xl bg-[#5F7A65]/10 border border-[#5F7A65]/20 flex items-center justify-center shrink-0 group-hover:bg-[#5F7A65]/15 transition-colors">
            <MatchAdemicIcon className="w-7 h-6" />
          </div>
          <div>
            <h2 className="font-bold text-lg tracking-tight text-slate-900 leading-none">
              MatchAdemic
            </h2>
            <span className="text-[10px] text-[#5F7A65] font-semibold tracking-wider uppercase">
              Portal Dosen
            </span>
          </div>
        </Link>

        {/* Nav Items */}
        <nav className="space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = pathname === item.href

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? "bg-[#7C9A82]/10 text-[#5F7A65] font-semibold"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? "text-[#5F7A65]" : "text-slate-500"}`} />
                {item.label}
              </Link>
            )
          })}
        </nav>
      </div>

      {/* Bottom Profile Card + Popover Menu */}
      <div ref={menuRef} className="relative">
        {menuOpen && (
          <div className="absolute bottom-full left-0 right-0 mb-2.5 bg-white border border-slate-200/90 rounded-2xl shadow-lg shadow-slate-900/5 overflow-hidden z-30">
            <Link
              href="/lecturer/profile"
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-3 px-4 py-3.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
            >
              <User className="w-4 h-4 text-[#5F7A65]" />
              <span>Profil</span>
            </Link>

            <div className="border-t border-slate-100" />

            <Link
              href="/settings"
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-3 px-4 py-3.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
            >
              <Settings className="w-4 h-4 text-[#5F7A65]" />
              <span>Pengaturan Akun</span>
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="w-full flex items-center gap-3 px-4 py-3.5 text-sm font-medium text-rose-600 hover:bg-rose-50/70 transition-colors cursor-pointer text-left disabled:opacity-50"
            >
              <LogOut className="w-4 h-4 text-rose-500" />
              <span>{loggingOut ? "Keluar..." : "Keluar (Log Out)"}</span>
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          className="w-full p-3 bg-slate-100/80 hover:bg-slate-100 border border-slate-200/80 rounded-2xl flex items-center gap-3 transition-colors cursor-pointer text-left"
        >
          <div className="w-9 h-9 rounded-full bg-[#5F7A65] text-white flex items-center justify-center font-bold text-xs shrink-0">
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold text-slate-900 truncate">{displayName}</p>
            <p className="text-[11px] text-slate-500 truncate">{subText}</p>
          </div>
          {menuOpen ? (
            <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
          )}
        </button>
      </div>
    </aside>
  )
}