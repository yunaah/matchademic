"use client"

import React, { useState, useRef, useEffect } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { logoutAction } from "@/app/actions/auth"
import { MatchAdemicIcon } from "@/components/MatchAdemicLogo"
import {
  LayoutDashboard,
  BookOpen,
  Trophy,
  Briefcase,
  Sparkles,
  Users,
  User,
  Settings,
  LogOut,
  ChevronUp,
} from "lucide-react"

interface SidebarProps {
  user: {
    fullName: string
    department: string | null
    institution: string
  }
}

export function Sidebar({ user }: SidebarProps) {
  const pathname = usePathname()
  const [isProfileOpen, setIsProfileOpen] = useState(false)
  const profileMenuRef = useRef<HTMLDivElement>(null)

  const navItems = [
    { label: "Dashboard", href: "/student/dashboard", icon: LayoutDashboard },
    { label: "Daftar Riset", href: "/student/research", icon: BookOpen },
    { label: "Daftar Lomba", href: "/student/competitions", icon: Trophy },
    { label: "Lamaran Saya", href: "/student/applications", icon: Briefcase },
    { label: "Daftar Talenta", href: "/student/talents", icon: Users },
    { label: "AI Match Matcher", href: "/student/ai-matcher", icon: Sparkles },
  ]

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const initials = user.fullName
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase()

  return (
    <aside className="w-64 bg-white border-r border-slate-200 hidden md:flex flex-col justify-between p-5 h-screen sticky top-0">
      <div className="space-y-8">
        {/* Logo MatchAdemic */}
        <Link href="/" className="flex items-center gap-3 px-2 group">
          <div className="w-10 h-10 rounded-xl bg-[#5F7A65]/10 border border-[#5F7A65]/20 flex items-center justify-center shrink-0 group-hover:bg-[#5F7A65]/15 transition-colors">
            <MatchAdemicIcon className="w-7 h-6" />
          </div>
          <div>
            <h2 className="font-bold text-lg tracking-tight text-slate-900 leading-none">
              MatchAdemic
            </h2>
            <span className="text-[10px] text-[#5F7A65] font-semibold tracking-wider uppercase">
              Research & Team Hub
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

      {/* Profile Card Bottom Dinamis dari Database */}
      <div className="relative" ref={profileMenuRef}>
        {isProfileOpen && (
          <div className="absolute bottom-full left-0 w-full mb-2 bg-white border border-slate-200 rounded-xl shadow-lg py-1.5 z-50">
            <Link
              href="/student/profile"
              onClick={() => setIsProfileOpen(false)}
              className={`flex items-center gap-2.5 px-3.5 py-2.5 text-xs font-medium transition-colors ${
                pathname === "/student/profile"
                  ? "bg-[#7C9A82]/10 text-[#5F7A65] font-semibold"
                  : "text-slate-700 hover:bg-slate-50 hover:text-[#5F7A65]"
              }`}
            >
              <User className="w-4 h-4 text-[#5F7A65]" />
              <span>Profil</span>
            </Link>

            <Link
              href="/settings"
              onClick={() => setIsProfileOpen(false)}
              className={`flex items-center gap-2.5 px-3.5 py-2.5 text-xs font-medium transition-colors ${
                pathname === "/settings"
                  ? "bg-[#7C9A82]/10 text-[#5F7A65] font-semibold"
                  : "text-slate-700 hover:bg-slate-50 hover:text-[#5F7A65]"
              }`}
            >
              <Settings className="w-4 h-4 text-[#5F7A65]" />
              <span>Pengaturan Akun</span>
            </Link>

            <div className="my-1 border-t border-slate-100" />

            <form action={logoutAction}>
              <button
                type="submit"
                className="w-full flex items-center gap-2.5 px-3.5 py-2.5 text-xs font-medium text-rose-600 hover:bg-rose-50 transition-colors text-left cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Keluar (Log Out)</span>
              </button>
            </form>
          </div>
        )}

        <button
          type="button"
          onClick={() => setIsProfileOpen(!isProfileOpen)}
          className={`w-full p-3 rounded-xl border flex items-center gap-3 transition-all text-left cursor-pointer ${
            isProfileOpen || pathname === "/student/profile"
              ? "bg-[#7C9A82]/10 border-[#5F7A65]/40 shadow-sm"
              : "bg-slate-50 border-slate-200/80 hover:bg-slate-100 hover:border-slate-300"
          }`}
        >
          <div className="w-9 h-9 rounded-full bg-[#5F7A65] text-white flex items-center justify-center font-bold text-sm shrink-0">
            {initials}
          </div>
          <div className="flex-1 overflow-hidden">
            <p className="text-xs font-semibold text-slate-900 truncate">{user.fullName}</p>
            <p className="text-[10px] text-slate-500 truncate">
              {user.department || "Mahasiswa"} ({user.institution || ""})
            </p>
          </div>
          <ChevronUp
            className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
              isProfileOpen ? "rotate-180 text-[#5F7A65]" : ""
            }`}
          />
        </button>
      </div>
    </aside>
  )
}