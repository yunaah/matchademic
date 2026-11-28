import { mkdir, writeFile } from "node:fs/promises"
import path from "node:path"

export async function uploadResumePdf(
  fileBuffer: Buffer,
  safeFileName: string
): Promise<string> {
  const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim()
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()

  // Jika konfigurasi Supabase tersedia, upload langsung ke Supabase Storage (aman untuk Vercel)
  if (rawUrl && serviceRoleKey) {
    // Ambil origin murni (misal: https://xyz.supabase.co) meskipun .env sempat terisi /rest/v1
    const supabaseOrigin = new URL(rawUrl).origin
    const bucket = "resumes"
    const cleanFileName = safeFileName.replace(/[^a-zA-Z0-9._-]/g, "_")

    const uploadEndpoint = `${supabaseOrigin}/storage/v1/object/${bucket}/${cleanFileName}`

    const res = await fetch(uploadEndpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${serviceRoleKey}`,
        apikey: serviceRoleKey,
        "Content-Type": "application/pdf",
        "x-upsert": "true",
      },
      body: new Uint8Array(fileBuffer),
    })

    if (!res.ok) {
      const errText = await res.text()
      throw new Error(`Gagal upload CV ke Supabase Storage: ${errText}`)
    }

    // Kembalikan Public URL permanen
    return `${supabaseOrigin}/storage/v1/object/public/${bucket}/${cleanFileName}`
  }

  // Fallback lokal (jika masih di localhost tanpa env Supabase)
  const uploadDir = path.join(process.cwd(), "public", "uploads")
  await mkdir(uploadDir, { recursive: true })
  await writeFile(path.join(uploadDir, safeFileName), fileBuffer)

  return `/uploads/${safeFileName}`
}