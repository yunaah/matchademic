import { NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const mode = searchParams.get("mode") || "login" // "login" | "register"
  const role = searchParams.get("role") || "STUDENT" // "STUDENT" | "LECTURER"

  const clientId = process.env.GOOGLE_CLIENT_ID
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
  const redirectUri = `${baseUrl}/api/auth/google/callback`

  if (!clientId) {
    return NextResponse.json(
      { error: "GOOGLE_CLIENT_ID belum diatur di file .env" },
      { status: 500 }
    )
  }

  // Simpan mode & role ke dalam state (di-encode Base64) agar terbaca di /callback
  const state = Buffer.from(JSON.stringify({ mode, role })).toString("base64url")

  const googleAuthUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth")
  googleAuthUrl.searchParams.set("client_id", clientId)
  googleAuthUrl.searchParams.set("redirect_uri", redirectUri)
  googleAuthUrl.searchParams.set("response_type", "code")
  googleAuthUrl.searchParams.set("scope", "openid email profile")
  googleAuthUrl.searchParams.set("access_type", "offline")
  googleAuthUrl.searchParams.set("prompt", "select_account")
  googleAuthUrl.searchParams.set("state", state)

  return NextResponse.redirect(googleAuthUrl.toString())
}