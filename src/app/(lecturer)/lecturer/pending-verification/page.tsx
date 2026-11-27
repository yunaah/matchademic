import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { db } from "@/lib/db"
import { LecturerVerificationView } from "@/components/LecturerVerificationView"

export default async function PendingVerificationPage() {
  const cookieStore = await cookies()
  const userId = cookieStore.get("matchademic_user_id")?.value

  if (!userId) {
    redirect("/login")
  }

  const user = await db.user.findUnique({
    where: { id: userId },
    include: { lecturerProfile: true },
  })

  if (!user || user.role !== "LECTURER") {
    redirect("/login")
  }

  // Jika sudah di-ACC Admin, langsung arahkan ke Dashboard Dosen
  if (user.lecturerProfile?.isVerified) {
    redirect("/lecturer/dashboard")
  }

  return (
    <LecturerVerificationView
      initialData={{
        fullName: user.fullName || "",
        email: user.email,
        nip: user.lecturerProfile?.nip || "",
        institution: user.lecturerProfile?.institution || user.institution || "",
        department: user.lecturerProfile?.department || user.department || "",
      }}
    />
  )
}