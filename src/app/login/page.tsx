import React from "react"
import { redirect } from "next/navigation"
import { db } from "@/lib/db"
import { setUserSession } from "@/lib/auth"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { GraduationCap, ArrowRight } from "lucide-react"

export const dynamic = "force-dynamic"

export default async function LoginPage() {
  // Ambil semua akun yang tersedia di database untuk demo login cepat
  const users = await db.user.findMany({
    orderBy: { createdAt: "asc" },
  })

  async function loginAsAction(formData: FormData) {
    "use server"
    const userId = formData.get("userId") as string
    const role = formData.get("role") as string

    if (!userId) return

    await setUserSession(userId)

    if (role === "ADMIN") {
      redirect("/admin/dashboard")
    } else if (role === "LECTURER") {
      redirect("/lecturer/dashboard")
    } else {
      redirect("/student/dashboard")
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        {/* LOGO */}
        <div className="flex flex-col items-center text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-[#5F7A65] flex items-center justify-center text-white shadow-lg shadow-[#5F7A65]/20">
            <GraduationCap className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">MatchAdemic</h1>
          <p className="text-xs text-slate-500">Pilih akun untuk masuk ke portal riset &amp; kompetisi</p>
        </div>

        {/* DAFTAR AKUN */}
        <Card className="border-slate-200/90 shadow-sm bg-white rounded-2xl">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-bold text-slate-900">Masuk ke Akun</CardTitle>
            <CardDescription className="text-xs text-slate-500">
              Klik salah satu akun di bawah untuk langsung masuk sesuai role.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {users.map((user) => {
              const isAdmin = user.role === "ADMIN"
              const isLecturer = user.role === "LECTURER"

              return (
                <form key={user.id} action={loginAsAction}>
                  <input type="hidden" name="userId" value={user.id} />
                  <input type="hidden" name="role" value={user.role} />
                  <button
                    type="submit"
                    className="w-full p-3.5 rounded-xl border border-slate-200 hover:border-[#5F7A65] hover:bg-[#7C9A82]/5 transition-all flex items-center justify-between text-left group cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${
                          isAdmin
                            ? "bg-indigo-100 text-indigo-800"
                            : isLecturer
                            ? "bg-amber-100 text-amber-800"
                            : "bg-[#5F7A65] text-white"
                        }`}
                      >
                        {user.fullName.substring(0, 2).toUpperCase()}
                      </div>
                      <div className="truncate">
                        <div className="flex items-center gap-2">
                          <p className="text-xs font-bold text-slate-900 truncate">{user.fullName}</p>
                          <span
                            className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase ${
                              isAdmin
                                ? "bg-indigo-50 text-indigo-700 border border-indigo-200"
                                : isLecturer
                                ? "bg-amber-50 text-amber-700 border border-amber-200"
                                : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            }`}
                          >
                            {isAdmin ? "Admin" : isLecturer ? "Dosen" : "Mahasiswa"}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#5F7A65] group-hover:translate-x-0.5 transition-all shrink-0" />
                  </button>
                </form>
              )
            })}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}