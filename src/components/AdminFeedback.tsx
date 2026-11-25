"use client"

import React, { useEffect, useState } from "react"
import { createPortal } from "react-dom"
import { useRouter, usePathname } from "next/navigation"
import {
  CheckCircle2,
  X,
  ShieldCheck,
  ShieldOff,
  Trash2,
  AlertTriangle,
  UserCog,
} from "lucide-react"
import { Button } from "@/components/ui/button"

const ADMIN_ACTION_MESSAGES: Record<
  string,
  { title: string; description: string; tone: "success" | "warning" }
> = {
  verified: {
    title: "Akun Dosen Diverifikasi",
    description:
      "Status dosen kini Terverifikasi dan dapat mempublikasikan lowongan riset.",
    tone: "success",
  },
  unverified: {
    title: "Verifikasi Dosen Dicabut",
    description: "Status dosen dikembalikan ke Menunggu Verifikasi.",
    tone: "warning",
  },
  deleted_project: {
    title: "Proyek Dihapus oleh Admin",
    description: "Postingan proyek beserta lamaran terkait telah dihapus dari sistem.",
    tone: "warning",
  },
  role_updated: {
    title: "Role Pengguna Diperbarui",
    description: "Hak akses akun pengguna telah berhasil diubah.",
    tone: "success",
  },
  deleted_user: {
    title: "Akun Pengguna Dihapus",
    description: "Akun pengguna beserta seluruh data terkait telah dihapus permanen.",
    tone: "warning",
  },
}

export function AdminToast({ action }: { action?: string }) {
  const router = useRouter()
  const pathname = usePathname()
  const [visible, setVisible] = useState(
    Boolean(action && ADMIN_ACTION_MESSAGES[action])
  )

  useEffect(() => {
    if (action && ADMIN_ACTION_MESSAGES[action]) {
      setVisible(true)
      const timer = setTimeout(() => {
        setVisible(false)
        router.replace(pathname, { scroll: false })
      }, 4500)
      return () => clearTimeout(timer)
    }
  }, [action, pathname, router])

  if (!visible || !action || !ADMIN_ACTION_MESSAGES[action]) return null

  const info = ADMIN_ACTION_MESSAGES[action]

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

export function VerifyLecturerButton({
  lecturerProfileId,
  lecturerName,
  nip,
  isCurrentlyVerified,
  toggleVerifyAction,
}: {
  lecturerProfileId: string
  lecturerName: string
  nip?: string | null
  isCurrentlyVerified: boolean
  toggleVerifyAction: (formData: FormData) => Promise<void>
}) {
  const [open, setOpen] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  return (
    <>
      {isCurrentlyVerified ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setOpen(true)}
          className="text-xs h-8 px-3 border-slate-200 text-slate-600 hover:text-amber-700 hover:bg-amber-50 rounded-lg gap-1.5 cursor-pointer"
        >
          <ShieldOff className="w-3.5 h-3.5" /> Cabut Verifikasi
        </Button>
      ) : (
        <Button
          type="button"
          size="sm"
          onClick={() => setOpen(true)}
          className="text-xs h-8 px-3 bg-[#5F7A65] hover:bg-[#4D6452] text-white rounded-lg gap-1.5 shadow-sm cursor-pointer"
        >
          <ShieldCheck className="w-3.5 h-3.5" /> Setujui Verifikasi
        </Button>
      )}

      {mounted &&
        open &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-[2px] animate-in fade-in duration-200"
            onClick={() => setOpen(false)}
          >
            <div
              className="w-full max-w-md bg-white border border-slate-200/90 rounded-2xl shadow-xl p-6 space-y-5 animate-in zoom-in-95 duration-200"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start gap-3.5">
                <div
                  className={`w-10 h-10 rounded-full border flex items-center justify-center shrink-0 ${
                    isCurrentlyVerified
                      ? "bg-amber-50 border-amber-200 text-amber-600"
                      : "bg-[#7C9A82]/15 border-[#7C9A82]/30 text-[#5F7A65]"
                  }`}
                >
                  {isCurrentlyVerified ? (
                    <ShieldOff className="w-5 h-5" />
                  ) : (
                    <ShieldCheck className="w-5 h-5" />
                  )}
                </div>
                <div className="space-y-1 flex-1">
                  <h3 className="text-sm font-bold text-slate-900">
                    {isCurrentlyVerified
                      ? "Cabut Status Verifikasi Dosen?"
                      : "Setujui Verifikasi Akun Dosen?"}
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    {isCurrentlyVerified ? (
                      <>
                        Akun{" "}
                        <span className="font-semibold text-slate-800">
                          {lecturerName}
                        </span>{" "}
                        tidak akan bisa membuka lowongan asisten riset baru hingga diverifikasi kembali.
                      </>
                    ) : (
                      <>
                        Pastikan identitas dosen{" "}
                        <span className="font-semibold text-slate-800">
                          {lecturerName}
                        </span>{" "}
                        {nip ? `(NIP/NIDN: ${nip})` : ""} sudah valid sebelum menyetujui akses publikasi riset.
                      </>
                    )}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setOpen(false)}
                  className="text-xs h-9 px-4 border-slate-200 text-slate-600 rounded-xl cursor-pointer"
                >
                  Batal
                </Button>

                <form action={toggleVerifyAction} onSubmit={() => setOpen(false)}>
                  <input
                    type="hidden"
                    name="lecturerProfileId"
                    value={lecturerProfileId}
                  />
                  <input
                    type="hidden"
                    name="nextVerified"
                    value={isCurrentlyVerified ? "false" : "true"}
                  />
                  <Button
                    type="submit"
                    size="sm"
                    className={`text-xs h-9 px-4 text-white rounded-xl gap-1.5 shadow-sm cursor-pointer ${
                      isCurrentlyVerified
                        ? "bg-amber-600 hover:bg-amber-700"
                        : "bg-[#5F7A65] hover:bg-[#4D6452]"
                    }`}
                  >
                    {isCurrentlyVerified ? "Ya, Cabut Verifikasi" : "Ya, Verifikasi Dosen"}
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

export function AdminDeleteProjectButton({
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

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => setOpen(true)}
        className="text-xs h-8 px-2.5 border-rose-200 text-rose-600 hover:bg-rose-50 rounded-lg gap-1 cursor-pointer"
      >
        <Trash2 className="w-3.5 h-3.5" /> Hapus
      </Button>

      {mounted &&
        open &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-[2px] animate-in fade-in duration-200"
            onClick={() => setOpen(false)}
          >
            <div
              className="w-full max-w-md bg-white border border-slate-200/90 rounded-2xl shadow-xl p-6 space-y-5 animate-in zoom-in-95 duration-200"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-full bg-rose-50 border border-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div className="space-y-1 flex-1">
                  <h3 className="text-sm font-bold text-slate-900">
                    Hapus Proyek dari Platform?
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Kamu akan menghapus{" "}
                    <span className="font-semibold text-slate-800">
                      &ldquo;{projectTitle}&rdquo;
                    </span>{" "}
                    sebagai tindakan moderasi admin. Aksi ini bersifat permanen.
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setOpen(false)}
                  className="text-xs h-9 px-4 border-slate-200 text-slate-600 rounded-xl cursor-pointer"
                >
                  Batal
                </Button>

                <form action={deleteAction} onSubmit={() => setOpen(false)}>
                  <input type="hidden" name="projectId" value={projectId} />
                  <Button
                    type="submit"
                    size="sm"
                    className="text-xs h-9 px-4 bg-rose-600 hover:bg-rose-700 text-white rounded-xl gap-1.5 shadow-sm cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Ya, Hapus Proyek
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

export function AdminManageUserButton({
  userId,
  userName,
  currentRole,
  isSelf,
  changeRoleAction,
  deleteUserAction,
}: {
  userId: string
  userName: string
  currentRole: "STUDENT" | "LECTURER" | "ADMIN"
  isSelf: boolean
  changeRoleAction: (formData: FormData) => Promise<void>
  deleteUserAction: (formData: FormData) => Promise<void>
}) {
  const [open, setOpen] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  function handleClose() {
    setOpen(false)
    setConfirmDelete(false)
  }

  if (isSelf) {
    return (
      <span className="text-[11px] font-medium text-slate-400 px-2.5 py-1 bg-slate-100 rounded-lg">
        Akun Anda
      </span>
    )
  }

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => setOpen(true)}
        className="text-xs h-8 px-3 border-slate-200 text-slate-600 hover:text-[#5F7A65] rounded-lg gap-1.5 cursor-pointer"
      >
        <UserCog className="w-3.5 h-3.5" /> Kelola Akun
      </Button>

      {mounted &&
        open &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-[2px] animate-in fade-in duration-200"
            onClick={handleClose}
          >
            <div
              className="w-full max-w-md bg-white border border-slate-200/90 rounded-2xl shadow-xl p-6 space-y-5 animate-in zoom-in-95 duration-200"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-slate-900">
                  Kelola Hak Akses: {userName}
                </h3>
                <p className="text-xs text-slate-500">
                  Ubah peran pengguna di sistem atau hapus akun jika melanggar ketentuan kampus.
                </p>
              </div>

              <form action={changeRoleAction} onSubmit={handleClose} className="space-y-3">
                <input type="hidden" name="userId" value={userId} />
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">
                    Role Pengguna
                  </label>
                  <select
                    name="newRole"
                    defaultValue={currentRole}
                    className="w-full h-9 px-3 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5F7A65]"
                  >
                    <option value="STUDENT">Mahasiswa (STUDENT)</option>
                    <option value="LECTURER">Dosen (LECTURER)</option>
                    <option value="ADMIN">Admin Sistem (ADMIN)</option>
                  </select>
                </div>

                <Button
                  type="submit"
                  size="sm"
                  className="w-full text-xs h-9 bg-[#5F7A65] hover:bg-[#4D6452] text-white rounded-xl cursor-pointer"
                >
                  Simpan Perubahan Role
                </Button>
              </form>

              <div className="pt-3 border-t border-slate-100 space-y-3">
                {!confirmDelete ? (
                  <div className="flex items-center justify-between gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setConfirmDelete(true)}
                      className="text-xs h-8 px-3 border-rose-200 text-rose-600 hover:bg-rose-50 rounded-lg gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Hapus Akun Permanen
                    </Button>

                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={handleClose}
                      className="text-xs h-8 px-3 text-slate-500 rounded-lg cursor-pointer"
                    >
                      Tutup
                    </Button>
                  </div>
                ) : (
                  <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 space-y-2.5">
                    <p className="text-[11px] text-rose-800 leading-relaxed">
                      <strong>Konfirmasi Penghapusan:</strong> Akun{" "}
                      <span className="font-semibold">{userName}</span> beserta seluruh proyek dan riwayat lamarannya akan dihapus permanen.
                    </p>
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setConfirmDelete(false)}
                        className="text-xs h-7 px-3 bg-white border-rose-200 text-slate-600 rounded-lg cursor-pointer"
                      >
                        Batal
                      </Button>
                      <form action={deleteUserAction} onSubmit={handleClose}>
                        <input type="hidden" name="userId" value={userId} />
                        <Button
                          type="submit"
                          size="sm"
                          className="text-xs h-7 px-3 bg-rose-600 hover:bg-rose-700 text-white rounded-lg gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" /> Ya, Hapus Permanen
                        </Button>
                      </form>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  )
}