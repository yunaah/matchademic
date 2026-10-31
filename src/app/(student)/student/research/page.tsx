import React from "react"
import { db } from "@/lib/db"
import { ProjectExplorer, ProjectItem } from "@/components/projectExplorer"

export default async function ResearchListPage() {
  const researchProjects = await db.project.findMany({
    where: {
      category: "RESEARCH",
    },
    include: {
      author: {
        select: {
          fullName: true,
          institution: true,
        },
      },
      applications: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  })

  // Format data ke format komponen ProjectItem
  const formattedProjects: ProjectItem[] = researchProjects.map((p) => ({
    id: p.id,
    title: p.title,
    description: p.description,
    category: p.category,
    tags: p.tags,
    requirements: p.requirements,
    maxApplicants: p.maxApplicants,
    openForBeginners: p.openForBeginners,
    authorName: p.author.fullName,
    authorInstitution: p.author.institution,
    applicantCount: p.applications.length,
  }))

  return <ProjectExplorer type="RESEARCH" initialProjects={formattedProjects} />
}