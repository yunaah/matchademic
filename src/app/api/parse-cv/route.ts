import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { mkdir, writeFile } from "node:fs/promises"
import path from "node:path"

// Ambil daftar model Flash stabil (hindari model preview/experimental yang limitnya 0)
async function getStableFlashModels(apiKey: string): Promise<string[]> {
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`,
      { signal: AbortSignal.timeout(5000) }
    )
    if (!res.ok) return ["gemini-3.8-flash", "gemini-2.0-flash"]

    const data = await res.json()
    const models: { name: string; supportedGenerationMethods?: string[] }[] = data.models || []

    const stableModels = models
      .filter(
        (m) =>
          m.name.includes("flash") &&
          !m.name.includes("preview") &&
          !m.name.includes("exp") &&
          !m.name.includes("omni") &&
          !m.name.includes("thinking") &&
          !m.name.includes("8b") &&
          m.supportedGenerationMethods?.includes("generateContent")
      )
      .map((m) => m.name.replace("models/", ""))

    // Urutkan versi terbaru di atas (misal gemini-3.8-flash, gemini-2.0-flash, dst.)
    stableModels.sort().reverse()
    return stableModels.length > 0
      ? stableModels
      : ["gemini-3.8-flash", "gemini-2.0-flash"]
  } catch {
    return ["gemini-3.8-flash", "gemini-2.0-flash"]
  }
}

export async function POST(req: Request) {
  try {
    const apiKey = process.env.GEMINI_API_KEY
    if (!apiKey) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY belum dipasang di file .env." },
        { status: 500 }
      )
    }

    const cookieStore = await cookies()
    const userId = cookieStore.get("matchademic_user_id")?.value

    const formData = await req.formData()
    const file = formData.get("file") as File | null

    if (!file || file.size === 0) {
      return NextResponse.json(
        { error: "File PDF tidak ditemukan." },
        { status: 400 }
      )
    }

    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    // Simpan file fisik PDF ke public/uploads agar bisa dibuka/diunduh
    const uploadDir = path.join(process.cwd(), "public", "uploads")
    await mkdir(uploadDir, { recursive: true })

    // Pertahankan nama asli file (dibersihkan hanya jika ada karakter ilegal path)
    const safeFileName = path.basename(file.name).replace(/\s+/g, "_")
    const filePath = path.join(uploadDir, safeFileName)

    await writeFile(filePath, buffer)
    const resumeUrl = `/uploads/${safeFileName}`

    const candidateModels = await getStableFlashModels(apiKey)
    console.log("Daftar kandidat model stabil:", candidateModels)

    const base64Pdf = buffer.toString("base64")

    const payload = JSON.stringify({
      contents: [
        {
          parts: [
            {
              inlineData: {
                mimeType: "application/pdf",
                data: base64Pdf,
              },
            },
            {
              text: `Ekstrak CV mahasiswa ini ke JSON valid singkat (maksimal 12 skill utama):
{
  "skills": ["skill1", "skill2"],
  "summary": "Ringkasan 2 kalimat Bahasa Indonesia tentang profil & keahlian utama kandidat.",
  "rawExperienceText": "Rangkuman singkat pengalaman proyek, magang, atau organisasi."
}`,
            },
          ],
        },
      ],
      generationConfig: {
        responseMimeType: "application/json",
        maxOutputTokens: 800,
      },
    })

    // Coba satu per satu model stabil sampai berhasil (anti-gagal jika satu model limit: 0)
    let lastErrorStatus = 500
    for (const modelName of candidateModels) {
      console.log("Mencoba model:", modelName)
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: AbortSignal.timeout(20000),
          body: payload,
        }
      )

      if (response.ok) {
        const data = await response.json()
        const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text

        if (rawText) {
          const parsed = JSON.parse(rawText)
          return NextResponse.json({
            resumeUrl,
            skills: Array.isArray(parsed.skills) ? parsed.skills : [],
            summary: parsed.summary || "",
            rawExperienceText: parsed.rawExperienceText || "",
          })
        }
      }

      lastErrorStatus = response.status
      const errText = await response.text()
      console.warn(`Model ${modelName} gagal (${response.status}):`, errText)
    }

    return NextResponse.json(
      {
        error: `Semua model aktif menolak permintaan (${lastErrorStatus}). Pastikan kuota Free Tier aktif di Google AI Studio.`,
      },
      { status: 502 }
    )
  } catch (error: any) {
    if (error?.name === "TimeoutError" || error?.name === "AbortError") {
      return NextResponse.json(
        { error: "Waktu tunggu habis (20 detik). Ukuran PDF terlalu besar atau koneksi lambat." },
        { status: 504 }
      )
    }
    console.error("Parse CV Error:", error)
    return NextResponse.json(
      { error: "Terjadi kesalahan saat membaca file PDF." },
      { status: 500 }
    )
  }
}