"use client"

import React, { useEffect, useState } from "react"
import { createPortal } from "react-dom"
import Link from "next/link"
import { useRouter, usePathname } from "next/navigation"
import {
  CheckCircle2,
  X,
  Trash2,
  AlertTriangle,
  Lock,
  Unlock,
  Pencil,
  Users,
} from "lucide-react"
import { Button } from "@/components/ui/button"

const ACTION_MESSAGES: Record<
  string,
  { title: string; description: string; tone: "success" | "warning" }
> = {
  created: {
    title: "Lowongan Riset Dipublikasikan",
    description:
      "Topik riset baru berhasil diterbitkan dan kini tampil di daftar lowongan mahasiswa.",
    tone: "success",
  },
  updated: {
    title: "Perubahan Disimpan",
    description: "Detail lowongan riset Anda berhasil diperbarui.",
    tone: "success",
  },
  closed: {
    title: "Rekrutmen Ditutup",
    description:
      "Lowongan riset ditutup sementara dan tidak menerima pelamar baru.",
    tone: "warning",
  },
  opened: {
    title: "Rekrutmen Dibuka Kembali",
    description: "Lowongan riset kembali aktif menerima lamaran mahasiswa.",
    tone: "success",
  },
  deleted: {
    title: "Lowongan Riset Dihapus",
    description:
      "Data lowongan riset beserta daftar lamarannya telah dihapus permanen.",
    tone: "warning",
  },
}

export function LecturerActionToast({ action }: { action?: string }) {
  const router = useRouter()
  const pathname = usePathname()
  const [visible, setVisible] = useState(
    Boolean(action && ACTION_MESSAGES[action])
  )

  useEffect(() => {
    if (action && ACTION_MESSAGES[action]) {
      setVisible(true)
      const timer = setTimeout(() => {
        setVisible(false)
        router.replace(pathname, { scroll: false })
      }, 4500)
      return () => clearTimeout(timer)
    }
  }, [action, pathname, router])

  if (!visible || !action || !ACTION_MESSAGES[action]) return null

  const info = ACTION_MESSAGES[action]

  function handleDismiss() {
    setVisible(false)
    router.replace(pathname, { scroll: false })
  }

  return (
    <div className="fixed bottom-6 right-6 z-50 max-w-sm w-full animate-in fade-in slide-in-from-bottom-4 duration-300">
      <div
        className={`p-4 rounded-2xl shadow-lg border bg-white flex items-start gap-3 ${
          info.tone === "success"
            ? "border-emerald-200 shadow-emerald-900/5"
            : "border-amber-200 shadow-amber-900/5"
        }`}
      >
        <div
          className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
            info.tone === "success"
              ? "bg-emerald-50 text-emerald-600"
              : "bg-amber-50 text-amber-600"
          }`}
        >
          <CheckCircle2 className="w-4 h-4" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-bold text-slate-900">{info.title}</p>
          <p className="text-[11px] text-slate-500 leading-relaxed mt-0.5">
            {info.description}
          </p>
        </div>
        <button
          type="button"
          onClick={handleDismiss}
          className="text-slate-400 hover:text-slate-600 p-1 rounded-lg cursor-pointer"
          aria-label="Tutup notifikasi"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  )
}

export function ToggleProjectStatusButton({
  projectId,
  projectTitle,
  isClosed,
  acceptedCount,
  totalApplicants,
  maxApplicants,
  toggleAction,
}: {
  projectId: string
  projectTitle: string
  isClosed: boolean
  acceptedCount: number
  totalApplicants: number
  maxApplicants: number
  toggleAction: (formData: FormData) => Promise<void>
}) {
  const [open, setOpen] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!open) return
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false)
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [open])

  const isQuotaFull = acceptedCount >= maxApplicants
  const isApplicantsReachedQuota = totalApplicants >= maxApplicants

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => setOpen(true)}
        className="w-full text-[11px] h-8 border-slate-200 text-slate-600 hover:text-amber-700 gap-1 cursor-pointer"
      >
        {isClosed ? (
          <>
            <Unlock className="w-3 h-3" /> Buka
          </>
        ) : (
          <>
            <Lock className="w-3 h-3" /> Tutup
          </>
        )}
      </Button>

      {mounted &&
        open &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-[2px] animate-in fade-in duration-200"
            onClick={() => setOpen(false)}
          >
            <div
              className="w-full max-w-md bg-white border border-slate-200/90 rounded-2xl shadow-xl shadow-slate-900/10 p-6 space-y-5 animate-in zoom-in-95 duration-200"
              onClick={(e) => e.stopPropagation()}
            >
              {!isClosed ? (
                /* MODAL KONFIRMASI TUTUP REKRUTMEN */
                <>
                  <div className="flex items-start gap-3.5">
                    <div className="w-10 h-10 rounded-full bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center shrink-0">
                      <Lock className="w-5 h-5" />
                    </div>
                    <div className="space-y-1 flex-1">
                      <h3 className="text-sm font-bold text-slate-900">
                        Yakin Mau Ditutup?
                      </h3>
                      <p className="text-xs text-slate-500 leading-relaxed">
                        Lowongan riset{" "}
                        <span className="font-semibold text-slate-800">
                          &ldquo;{projectTitle}&rdquo;
                        </span>{" "}
                        akan ditutup sementara sehingga mahasiswa baru tidak dapat mengirim lamaran. Anda tetap bisa menyeleksi pelamar yang sudah masuk ({totalApplicants} orang).
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setOpen(false)}
                      className="text-xs h-9 px-4 border-slate-200 text-slate-600 hover:bg-slate-50 rounded-xl cursor-pointer"
                    >
                      Batal
                    </Button>

                    <form action={toggleAction} onSubmit={() => setOpen(false)}>
                      <input type="hidden" name="projectId" value={projectId} />
                      <input type="hidden" name="nextStatus" value="CLOSED" />
                      <Button
                        type="submit"
                        size="sm"
                        className="text-xs h-9 px-4 bg-amber-600 hover:bg-amber-700 text-white rounded-xl gap-1.5 shadow-sm shadow-amber-600/20 cursor-pointer"
                      >
                        <Lock className="w-3.5 h-3.5" /> Ya, Tutup Lowongan
                      </Button>
                    </form>
                  </div>
                </>
              ) : (
                /* MODAL KONFIRMASI BUKA KEMBALI (+ PENGECEKAN KUOTA) */
                <>
                  <div className="flex items-start gap-3.5">
                    <div
                      className={`w-10 h-10 rounded-full border flex items-center justify-center shrink-0 ${
                        isQuotaFull
                          ? "bg-amber-50 border-amber-200 text-amber-600"
                          : "bg-[#7C9A82]/15 border-[#7C9A82]/30 text-[#5F7A65]"
                      }`}
                    >
                      <Unlock className="w-5 h-5" />
                    </div>
                    <div className="space-y-1.5 flex-1">
                      <h3 className="text-sm font-bold text-slate-900">
                        Yakin Mau Dibuka Kembali?
                      </h3>
                      <p className="text-xs text-slate-500 leading-relaxed">
                        Lowongan riset{" "}
                        <span className="font-semibold text-slate-800">
                          &ldquo;{projectTitle}&rdquo;
                        </span>{" "}
                        akan kembali tampil aktif dan terbuka untuk pelamar mahasiswa.
                      </p>

                      {/* PERINGATAN JIKA KUOTA SUDAH PENUH / PELAMAR SUDAH MENCAPAI KUOTA */}
                      {isQuotaFull ? (
                        <div className="mt-2.5 p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-[11px] space-y-1">
                          <p className="font-bold flex items-center gap-1.5">
                            <Users className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                            Kuota Asisten Sudah Terpenuhi ({acceptedCount}/{maxApplicants} Diterima)
                          </p>
                          <p className="text-amber-800 leading-relaxed">
                            Lebih baik tambah jumlah kuota asisten terlebih dahulu agar mahasiswa baru bisa diterima tanpa melebihi batas kuota.
                          </p>
                        </div>
                      ) : isApplicantsReachedQuota ? (
                        <div className="mt-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 text-[11px] space-y-1">
                          <p className="font-bold flex items-center gap-1.5 text-slate-800">
                            <Users className="w-3.5 h-3.5 text-[#5F7A65] shrink-0" />
                            Pelamar Masuk Sudah {totalApplicants}/{maxApplicants} Orang ({acceptedCount} Diterima)
                          </p>
                          <p className="text-slate-600 leading-relaxed">
                            Jika Anda membutuhkan lebih banyak asisten, pertimbangkan untuk menambah jumlah kuota orang yang bisa melamar.
                          </p>
                        </div>
                      ) : null}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-slate-100">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setOpen(false)}
                      className="text-xs h-9 px-3.5 border-slate-200 text-slate-600 hover:bg-slate-50 rounded-xl cursor-pointer"
                    >
                      Batal
                    </Button>

                    {(isQuotaFull || isApplicantsReachedQuota) && (
                      <Link
                        href={`/lecturer/create-research?editId=${projectId}`}
                        onClick={() => setOpen(false)}
                      >
                        <Button
                          type="button"
                          size="sm"
                          className="text-xs h-9 px-3.5 bg-[#5F7A65] hover:bg-[#4D6452] text-white rounded-xl gap-1.5 shadow-sm cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" /> Tambah Kuota Dulu
                        </Button>
                      </Link>
                    )}

                    <form action={toggleAction} onSubmit={() => setOpen(false)}>
                      <input type="hidden" name="projectId" value={projectId} />
                      <input type="hidden" name="nextStatus" value="OPEN" />
                      <Button
                        type="submit"
                        variant={isQuotaFull ? "outline" : "default"}
                        size="sm"
                        className={`text-xs h-9 px-3.5 rounded-xl gap-1.5 cursor-pointer ${
                          isQuotaFull
                            ? "border-slate-200 text-slate-700 hover:bg-slate-50"
                            : "bg-[#5F7A65] hover:bg-[#4D6452] text-white shadow-sm"
                        }`}
                      >
                        <Unlock className="w-3.5 h-3.5" /> Tetap Buka
                      </Button>
                    </form>
                  </div>
                </>
              )}
            </div>
          </div>,
          document.body
        )}
    </>
  )
}

export function DeleteProjectButton({
  projectId,
  projectTitle,
  deleteAction,
}: {
  projectId: string
  projectTitle: string
  deleteAction: (formData: FormData) => Promise<void>
}) {
  const [open, setOpen] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!open) return
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false)
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [open])

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => setOpen(true)}
        className="w-full text-[11px] h-8 border-rose-200 text-rose-600 hover:bg-rose-50 gap-1 cursor-pointer"
      >
        <Trash2 className="w-3 h-3" /> Hapus
      </Button>

      {mounted &&
        open &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-[2px] animate-in fade-in duration-200"
            onClick={() => setOpen(false)}
          >
            <div
              className="w-full max-w-md bg-white border border-slate-200/90 rounded-2xl shadow-xl shadow-slate-900/10 p-6 space-y-5 animate-in zoom-in-95 duration-200"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-full bg-rose-50 border border-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div className="space-y-1 flex-1">
                  <h3 className="text-sm font-bold text-slate-900">
                    Hapus Lowongan Riset?
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Anda yakin ingin menghapus{" "}
                    <span className="font-semibold text-slate-800">
                      &ldquo;{projectTitle}&rdquo;
                    </span>
                    ? Semua data lamaran mahasiswa pada riset ini juga akan terhapus secara permanen.
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setOpen(false)}
                  className="text-xs h-9 px-4 border-slate-200 text-slate-600 hover:bg-slate-50 rounded-xl cursor-pointer"
                >
                  Batal
                </Button>

                <form action={deleteAction} onSubmit={() => setOpen(false)}>
                  <input type="hidden" name="projectId" value={projectId} />
                  <Button
                    type="submit"
                    size="sm"
                    className="text-xs h-9 px-4 bg-rose-600 hover:bg-rose-700 text-white rounded-xl gap-1.5 shadow-sm shadow-rose-600/20 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Ya, Hapus Riset
                  </Button>
                </form>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  )
}