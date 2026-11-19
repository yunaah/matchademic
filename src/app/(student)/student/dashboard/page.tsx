import React from "react"
import { redirect } from "next/navigation"
import { revalidatePath } from "next/cache"
import { db } from "@/lib/db"
import { getCurrentUser } from "@/lib/auth"
import { getRecentProjectIds, recordRecentProjectView } from "@/lib/recent-views"
import { DashboardClientFeed } from "@/components/DashboardClientFeed"

// Hitung skor kecocokan berbasis skill & ringkasan CV
function calculateSkillMatchScore(
  studentSkills: string[],
  requirements: string[],
  gpa?: number | null
): { score: number; reason: string } {
  if (requirements.length === 0) {
    return { score: 85, reason: "Profil akademik memenuhi kualifikasi umum proyek." }
  }

  const normalizedStudent = studentSkills.map((s) => s.toLowerCase())
  const matched = requirements.filter((req) =>
    normalizedStudent.some(
      (s) => s.includes(req.toLowerCase()) || req.toLowerCase().includes(s)
    )
  )

  const ratio = matched.length / requirements.length
  const gpaBonus = gpa && gpa >= 3.5 ? 8 : gpa && gpa >= 3.0 ? 4 : 0
  const rawScore = Math.min(98, Math.round(45 + ratio * 47 + gpaBonus))

  const reason =
    matched.length > 0
      ? `Cocok pada ${matched.length}/${requirements.length} keahlian utama (${matched.join(", ")})${
          gpa ? ` dengan IPK ${gpa.toFixed(2)}` : ""
        }.`
      : `Kandidat memiliki potensi lintas bidang${
          gpa ? ` didukung rekam jejak akademik IPK ${gpa.toFixed(2)}` : ""
        }.`

  return { score: rawScore, reason }
}

export default async function DashboardPage() {
  const user = await getCurrentUser()
  if (!user || user.role !== "STUDENT") {
    redirect("/login")
  }

  // Server Action 1-Klik Lamar langsung dari Dashboard
  async function applyToProjectAction(formData: FormData) {
    "use server"

    const currentUser = await getCurrentUser()
    if (!currentUser) redirect("/login")

    const projectId = formData.get("projectId") as string
    if (!projectId) return

    await recordRecentProjectView(projectId)

    const existingApp = await db.application.findFirst({
      where: {
        projectId,
        applicantId: currentUser.id,
      },
    })
    if (existingApp) return

    // Wajib memiliki CV PDF sebelum melamar riset atau lomba
    if (!currentUser.studentProfile?.resumeUrl) {
      redirect("/student/profile?reason=cv_required")
    }

    const project = await db.project.findUnique({
      where: { id: projectId },
      include: {
        applications: {
          where: { status: "ACCEPTED" },
        },
      },
    })

    // Cegah pembuat tim/proyek melamar ke timnya sendiri atau ke proyek yang sudah tutup
    if (!project || project.authorId === currentUser.id || project.status === "CLOSED") return
    if (project.applications.length >= project.maxApplicants) return

    const studentSkills = currentUser.studentProfile?.parsedSkills || []
    const studentGpa = currentUser.studentProfile?.gpa || null
    const { score, reason } = calculateSkillMatchScore(
      studentSkills,
      project.requirements,
      studentGpa
    )

    await db.application.create({
      data: {
        projectId,
        applicantId: currentUser.id,
        status: "PENDING",
        matchScore: score,
        matchReason: reason,
      },
    })

    revalidatePath("/student/dashboard")
    revalidatePath("/student/applications")
    revalidatePath("/student/research")
    revalidatePath("/student/competitions")
  }

  // 1. Hitung Statistik Nyata dari Database (termasuk Lomba Kamu)
  const [followedResearchCount, myCompetitionsCount, pendingApplicationsCount] = await Promise.all([
    db.application.count({
      where: {
        applicantId: user.id,
        status: "ACCEPTED",
        project: { category: "RESEARCH" },
      },
    }),
    db.project.count({
      where: {
        authorId: user.id,
        category: "COMPETITION",
      },
    }),
    db.application.count({
      where: {
        applicantId: user.id,
        status: "PENDING",
      },
    }),
  ])

  // 2. Cek Status CV 3 Kondisi (VERIFIED | UNVERIFIED | MISSING)
  const profile = user.studentProfile
  let cvStatus: "VERIFIED" | "UNVERIFIED" | "MISSING" = "MISSING"
  if (profile?.resumeUrl) {
    if ((profile.parsedSkills && profile.parsedSkills.length > 0) || profile.parsedSummary) {
      cvStatus = "VERIFIED"
    } else {
      cvStatus = "UNVERIFIED"
    }
  }

  // 3. Ambil Daftar Proyek Riset & Lomba Orang Lain + Prioritaskan Terakhir Dilihat User
  const recentIds = await getRecentProjectIds()

  const [allResearch, otherCompetitions] = await Promise.all([
    db.project.findMany({
      where: { category: "RESEARCH" },
      include: {
        author: { select: { fullName: true, institution: true } },
        applications: {
          select: { applicantId: true, status: true },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 12,
    }),
    db.project.findMany({
      where: {
        category: "COMPETITION",
        authorId: { not: user.id }, // Kecualikan tim lomba yang dibuat oleh user sendiri
      },
      include: {
        author: { select: { fullName: true, institution: true } },
        applications: {
          select: { applicantId: true, status: true },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 12,
    }),
  ])

  // Urutkan agar yang baru dilihat user muncul di urutan paling depan
  const sortByRecentlyViewed = <T extends { id: string }>(items: T[]) => {
    return [...items].sort((a, b) => {
      const idxA = recentIds.indexOf(a.id)
      const idxB = recentIds.indexOf(b.id)
      if (idxA === -1 && idxB === -1) return 0
      if (idxA === -1) return 1
      if (idxB === -1) return -1
      return idxA - idxB
    })
  }

  const formatProjects = (projects: typeof allResearch) =>
    sortByRecentlyViewed(projects).map((p) => {
      const userApp = p.applications.find((a) => a.applicantId === user.id)
      const acceptedCount = p.applications.filter((a) => a.status === "ACCEPTED").length
      return {
        id: p.id,
        title: p.title,
        description: p.description,
        category: p.category,
        tags: p.tags,
        requirements: p.requirements,
        maxApplicants: p.maxApplicants,
        openForBeginners: p.openForBeginners,
        status: p.status,
        author: p.author,
        isOwner: p.authorId === user.id,
        acceptedCount,
        totalApplicantsCount: p.applications.length,
        userApplicationStatus: userApp ? userApp.status : null,
      }
    })

  return (
    <DashboardClientFeed
      studentName={user.fullName}
      followedResearchCount={followedResearchCount}
      myCompetitionsCount={myCompetitionsCount}
      pendingApplicationsCount={pendingApplicationsCount}
      cvStatus={cvStatus}
      researchProjects={formatProjects(allResearch)}
      competitionProjects={formatProjects(otherCompetitions)}
      applyAction={applyToProjectAction}
    />
  )
}