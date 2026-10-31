"use client"

import React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { 
  GraduationCap, 
  LayoutDashboard, 
  BookOpen, 
  Trophy, 
  Briefcase, 
  Sparkles, 
  Users 
} from "lucide-react"


export function Sidebar() {
  const pathname = usePathname()

  const navItems = [
    { label: "Dashboard", href: "/student/dashboard", icon: LayoutDashboard },
    { label: "Daftar Riset", href: "/student/research", icon: BookOpen },
    { label: "Daftar Lomba", href: "/student/competitions", icon: Trophy },
    { label: "Lamaran Saya", href: "/student/applications", icon: Briefcase },
    { label: "Daftar Talenta", href: "/student/talents", icon: Users },
    { label: "AI Match Matcher", href: "/student/ai-matcher", icon: Sparkles },
  ]

  return (
    <aside className="w-64 bg-white border-r border-slate-200 hidden md:flex flex-col justify-between p-5 h-screen sticky top-0">
      <div className="space-y-8">
        {/* Logo MatchAdemic */}
        <div className="flex items-center gap-3 px-2">
          <div className="w-10 h-10 rounded-xl bg-[#7C9A82] flex items-center justify-center text-white shadow-md shadow-[#7C9A82]/20">
            <GraduationCap className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-bold text-lg tracking-tight text-slate-900 leading-none">MatchAdemic</h2>
            <span className="text-[10px] text-[#7C9A82] font-semibold tracking-wider uppercase">Research & Team Hub</span>
          </div>
        </div>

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

      {/* Profile Card Bottom */}
      <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-xl flex items-center gap-3">
        <div className="w-9 h-9 rounded-full bg-[#5F7A65] text-white flex items-center justify-center font-bold text-sm">
          YD
        </div>
        <div className="flex-1 overflow-hidden">
          <p className="text-xs font-semibold text-slate-900 truncate">Yuna Shabrina</p>
          <p className="text-[10px] text-slate-500 truncate">Teknologi Informasi (USU)</p>
        </div>
      </div>
    </aside>
  )
}