import { redirect } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, UserCheck, Shield } from "lucide-react"
import { getCurrentUser } from "@/lib/auth"
import { MatchAdemicIcon } from "@/components/MatchAdemicLogo"
import { AccountSecurityForm } from "@/components/AccountSecurityForm"

export default async function SettingsPage() {
  const user = await getCurrentUser()
  if (!user) {
    redirect("/login")
  }

  const roleConfig =
    {
      STUDENT: {
        label: "Portal Mahasiswa",
        backHref: "/student/dashboard",
        badgeClass: "bg-[#5F7A65]/10 text-[#5F7A65] border-[#5F7A65]/20",
      },
      LECTURER: {
        label: "Portal Dosen",
        backHref: "/lecturer/dashboard",
        badgeClass: "bg-[#5F7A65]/10 text-[#5F7A65] border-[#5F7A65]/20",
      },
      ADMIN: {
        label: "Portal Admin",
        backHref: "/admin/dashboard",
        badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
      },
    }[user.role] || {
      label: user.role,
      backHref: "/",
      badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
    }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header selaras dengan Sidebar MatchAdemic */}
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-4 sm:px-6">
          <Link href={roleConfig.backHref} className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-[#5F7A65]/10 border border-[#5F7A65]/20 flex items-center justify-center shrink-0 group-hover:bg-[#5F7A65]/15 transition-colors">
              <MatchAdemicIcon className="w-7 h-6" />
            </div>
            <div>
              <h2 className="font-bold text-lg tracking-tight text-slate-900 leading-none">
                MatchAdemic
              </h2>
              <span className="text-[10px] text-[#5F7A65] font-semibold tracking-wider uppercase">
                {roleConfig.label}
              </span>
            </div>
          </Link>

          <Link
            href={roleConfig.backHref}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:border-[#5F7A65]/30 hover:bg-[#5F7A65]/5 hover:text-[#5F7A65]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Kembali ke Dashboard
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Pengaturan Akun
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Kelola keamanan kata sandi dan kredensial masuk akun MatchAdemic Anda.
            </p>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-semibold ${roleConfig.badgeClass}`}
          >
            {user.role === "ADMIN" ? (
              <Shield className="h-3.5 w-3.5" />
            ) : (
              <UserCheck className="h-3.5 w-3.5" />
            )}
            {roleConfig.label}
          </span>
        </div>

        <AccountSecurityForm
          name={user.fullName}
          email={user.email}
          hasPassword={Boolean(user.password)}
        />
      </main>
    </div>
  )
}