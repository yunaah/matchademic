import { cookies } from "next/headers"

const RECENT_COOKIE = "matchademic_recent_projects"

export async function recordRecentProjectView(projectId: string) {
  const cookieStore = await cookies()
  const raw = cookieStore.get(RECENT_COOKIE)?.value
  let ids: string[] = []

  try {
    ids = raw ? JSON.parse(raw) : []
  } catch {
    ids = []
  }

  // Taruh projectId terbaru di paling depan, hapus duplikat, simpan maksimal 10 terakhir
  const updated = [projectId, ...ids.filter((id) => id !== projectId)].slice(0, 10)

  cookieStore.set(RECENT_COOKIE, JSON.stringify(updated), {
    path: "/",
    maxAge: 60 * 60 * 24 * 30, // 30 hari
  })
}

export async function getRecentProjectIds(): Promise<string[]> {
  const cookieStore = await cookies()
  const raw = cookieStore.get(RECENT_COOKIE)?.value
  try {
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}