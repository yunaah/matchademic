"use client"

import React, { useEffect, useState, useRef } from "react"
import { usePathname, useSearchParams } from "next/navigation"
import { CheckCircle2, X } from "lucide-react"

function inferSmartToast(form: HTMLFormElement, buttonText: string) {
  const customTitle = form.dataset.toastTitle
  const customDesc = form.dataset.toastDesc
  if (customTitle) {
    return {
      title: customTitle,
      description: customDesc || "Permintaan Anda telah berhasil diproses.",
    }
  }

  const explicitTarget = form.dataset.targetName?.trim()
  const isProjectDetailPage = window.location.pathname.startsWith("/student/projects/")
  const pageMainTitle = isProjectDetailPage
    ? document.querySelector("main h1, h1")?.textContent?.trim()
    : null

  const card = form.closest("[data-slot='card'], .rounded-xl, .rounded-2xl")
  const cardHeading = card?.querySelector("h1, h2, h3, h4, h5")?.textContent?.trim()

  const heading = explicitTarget || pageMainTitle || cardHeading
  const targetName = heading ? `"${heading}"` : "proyek ini"

  const btn = buttonText.toLowerCase()

  if (btn.includes("lamar riset")) {
    return {
      title: "Lamaran Riset Terkirim!",
      description: `Lamaran asisten riset untuk ${targetName} berhasil dikirim dan menunggu review dosen.`,
    }
  }
  if (btn.includes("gabung tim")) {
    return {
      title: "Permintaan Gabung Tim Terkirim!",
      description: `Lamaran bergabung ke tim ${targetName} berhasil dikirim ke ketua tim.`,
    }
  }
  if (btn.includes("terima")) {
    return {
      title: "Kandidat Berhasil Diterima!",
      description: `Status pelamar pada ${targetName} telah diperbarui menjadi Diterima.`,
    }
  }
  if (btn.includes("tolak")) {
    return {
      title: "Lamaran Ditolak",
      description: `Status pelamar pada ${targetName} telah diperbarui menjadi Ditolak.`,
    }
  }
  if (btn.includes("ubah keputusan")) {
    return {
      title: "Keputusan Direset",
      description: "Status pelamar dikembalikan ke menunggu tinjauan.",
    }
  }
  if (btn.includes("verifikasi")) {
    return {
      title: "Akun Dosen Diverifikasi!",
      description: "Lencana terverifikasi kini aktif pada profil dosen tersebut.",
    }
  }
  if (btn.includes("hapus")) {
    return {
      title: "Data Berhasil Dihapus",
      description: "Item yang dipilih telah dihapus dari sistem.",
    }
  }
  if (btn.includes("simpan") || btn.includes("perbarui")) {
    return {
      title: "Perubahan Disimpan!",
      description: "Data terbaru Anda telah berhasil disimpan ke sistem.",
    }
  }

  return {
    title: "Berhasil Diproses!",
    description: `Aksi pada ${targetName} telah berhasil dijalankan.`,
  }
}

export function GlobalFormFeedback() {
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [progress, setProgress] = useState(0)
  const [toast, setToast] = useState<{ title: string; description: string } | null>(null)

  const pendingSubmissionRef = useRef(false)
  const plannedToastRef = useRef<{ title: string; description: string } | null>(null)

  const finishSubmission = () => {
    if (!pendingSubmissionRef.current) return
    pendingSubmissionRef.current = false

    setProgress(100)
    setTimeout(() => {
      setIsSubmitting(false)
      setProgress(0)
    }, 250)

    const hasSpecificAction =
      window.location.search.includes("action=") || Boolean(searchParams.get("action"))

    if (!hasSpecificAction && plannedToastRef.current) {
      setToast(plannedToastRef.current)
      setTimeout(() => setToast(null), 4500)
    }
    plannedToastRef.current = null
  }

  useEffect(() => {
    if (searchParams.get("action")) {
      pendingSubmissionRef.current = false
      plannedToastRef.current = null
      setToast(null)
    }
    finishSubmission()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, searchParams])

  useEffect(() => {
    const handleFormSubmit = (e: SubmitEvent) => {
      const form = e.target as HTMLFormElement
      if (!form || form.tagName !== "FORM") return

      // Abaikan halaman auth & form client-side (sudah punya loading & alert error sendiri)
      const isAuthPage =
        pathname.startsWith("/login") ||
        pathname.startsWith("/register") ||
        pathname.startsWith("/forgot-password") ||
        pathname.startsWith("/reset-password") ||
        pathname.startsWith("/settings")

      if (isAuthPage || form.dataset.noGlobalToast === "true") return

      const submitter =
        (e.submitter as HTMLButtonElement) ||
        form.querySelector<HTMLButtonElement>('button[type="submit"]')

      const rawBtnText = submitter?.textContent?.trim() || ""

      const isStudentTeamCrud =
        pathname.startsWith("/student/talents") &&
        (rawBtnText.includes("Hapus") ||
          rawBtnText.includes("Tutup") ||
          rawBtnText.includes("Buka"))

      pendingSubmissionRef.current = true
      plannedToastRef.current = isStudentTeamCrud
        ? null
        : inferSmartToast(form, rawBtnText)

      setIsSubmitting(true)
      setProgress(30)

      setTimeout(() => {
        finishSubmission()
      }, 1500)
    }

    document.addEventListener("submit", handleFormSubmit)
    return () => document.removeEventListener("submit", handleFormSubmit)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname])

  useEffect(() => {
    if (!isSubmitting) return
    const interval = setInterval(() => {
      setProgress((prev) => (prev < 88 ? prev + Math.random() * 14 : prev))
    }, 250)
    return () => clearInterval(interval)
  }, [isSubmitting])

  return (
    <>
      {isSubmitting && (
        <div className="fixed top-0 left-0 right-0 z-[9999] h-1 bg-transparent pointer-events-none">
          <div
            className="h-full bg-[#5F7A65] shadow-[0_0_8px_rgba(95,122,101,0.6)] transition-all duration-300 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}

      {toast && (
        <div className="fixed bottom-5 right-5 z-[9999] max-w-sm w-full px-4 sm:px-0 animate-in slide-in-from-bottom-4 fade-in duration-200">
          <div className="flex items-start gap-3 p-4 rounded-xl border border-slate-200/90 bg-white/95 shadow-lg backdrop-blur-md">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div className="flex-1 space-y-0.5">
              <p className="text-xs font-bold text-slate-900">{toast.title}</p>
              <p className="text-[11px] text-slate-500 leading-relaxed">{toast.description}</p>
            </div>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </>
  )
}