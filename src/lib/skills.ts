export function normalizeSkillKey(skill: string): string {
  return skill
    .toLowerCase()
    .replace(/[^a-z0-9+#]/g, "")
    .trim()
}

export function deduplicateSkills(skills: string[]): string[] {
  const seen = new Set<string>()
  const result: string[] = []

  for (const raw of skills) {
    const cleaned = raw.trim()
    if (!cleaned) continue

    const key = normalizeSkillKey(cleaned)
    if (!seen.has(key)) {
      seen.add(key)
      result.push(cleaned)
    }
  }

  return result
}