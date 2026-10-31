import type { Metadata } from "next"
import { Plus_Jakarta_Sans } from "next/font/google" // atau Inter
import "./globals.css"

const jakarta = Plus_Jakarta_Sans({ 
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"]
})

export const metadata: Metadata = {
  title: "MatchAdemic - Research & Academic Collaboration Platform",
  description: "Platform kolaborasi riset dan tim akademik berbasis AI",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="id">
      <body className={`${jakarta.className} antialiased bg-[#F8FAFC]`}>
        {children}
      </body>
    </html>
  )
}