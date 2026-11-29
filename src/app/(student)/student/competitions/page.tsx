import React from "react"
import { redirect } from "next/navigation"
import { revalidatePath } from "next/cache"
import { db } from "@/lib/db"
import { getCurrentUser } from "@/lib/auth"
import { recordRecentProjectView } from "@/lib/recent-views"
import { ProjectExplorer, ProjectItem } from "@/components/projectExplorer"

function calculateSkillMatchScore(
  studentSkills: string[],
  requirements: string[],
  gpa?: number | null
): { score: number; reason: string } {
  if (requirements.length === 0) {
    return { score: 85, reason: "Profil akademik memenuhi kualifikasi umum tim lomba." }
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

export default async function CompetitionsListPage() {
  const user = await getCurrentUser()
  if (!user || user.role !== "STUDENT") {
    redirect("/login")
  }

  async function applyToCompetitionAction(formData: FormData) {
    "use server"

    const currentUser = await getCurrentUser()
    if (!currentUser) redirect("/login")

    // Wajib memiliki CV PDF sebelum melamar riset atau lomba
    if (!currentUser.studentProfile?.resumeUrl) {
      redirect("/student/profile?reason=cv_required")
    }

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

    const project = await db.project.findUnique({
      where: { id: projectId },
      include: {
        applications: {
          where: { status: "ACCEPTED" },
        },
      },
    })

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
    revalidatePath("/student/competitions")
    revalidatePath("/student/applications")
  }

  const competitionProjects = await db.project.findMany({
    where: {
      category: "COMPETITION",
    },
    include: {
      author: {
        select: {
          fullName: true,
          institution: true,
        },
      },
      applications: {
        select: {
          applicantId: true,
          status: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  })

  const formattedProjects: ProjectItem[] = competitionProjects.map((p) => {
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
      authorName: p.author.fullName,
      authorInstitution: p.author.institution || "",
      applicantCount: acceptedCount,
      totalApplicantsCount: p.applications.length,
      isOwner: p.authorId === user.id,
      userApplicationStatus: userApp ? userApp.status : null,
    }
  })

  return (
    <ProjectExplorer
      type="COMPETITION"
      initialProjects={formattedProjects}
      hasCv={Boolean(user.studentProfile?.resumeUrl)}
      applyAction={applyToCompetitionAction}
    />
  )
}