import { NextRequest, NextResponse } from "next/server"
import { readFile } from "node:fs/promises"
import path from "node:path"

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ filename: string }> }
) {
  try {
    const { filename } = await params
    const decoded = decodeURIComponent(filename)
    const safeFilename = path.basename(decoded)
    const uploadDir = path.join(process.cwd(), "public", "uploads")

    let fileBuffer: Buffer
    try {
      fileBuffer = await readFile(path.join(uploadDir, safeFilename))
    } catch {
      const spaceFilename = safeFilename.replace(/_/g, " ")
      fileBuffer = await readFile(path.join(uploadDir, spaceFilename))
    }

    return new NextResponse(new Uint8Array(fileBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="${safeFilename}"`,
      },
    })
  } catch {
    return NextResponse.json(
      { error: "File CV tidak ditemukan di server." },
      { status: 404 }
    )
  }
}