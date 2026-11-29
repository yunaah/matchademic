import { Loader2 } from "lucide-react"

export default function PortalLoading() {
  return (
    <div className="p-8 max-w-6xl mx-auto space-y-6 w-full animate-pulse">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <div className="h-7 w-56 bg-slate-200 rounded-lg" />
          <div className="h-4 w-80 bg-slate-100 rounded-md" />
        </div>
        <div className="flex items-center gap-2 text-xs font-medium text-[#5F7A65] bg-[#5F7A65]/10 px-3 py-1.5 rounded-full">
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
          Memuat halaman...
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="h-28 bg-white border border-slate-200/80 rounded-xl p-5 space-y-3">
          <div className="h-3 w-24 bg-slate-200 rounded" />
          <div className="h-7 w-16 bg-slate-100 rounded" />
        </div>
        <div className="h-28 bg-white border border-slate-200/80 rounded-xl p-5 space-y-3">
          <div className="h-3 w-24 bg-slate-200 rounded" />
          <div className="h-7 w-16 bg-slate-100 rounded" />
        </div>
        <div className="h-28 bg-white border border-slate-200/80 rounded-xl p-5 space-y-3">
          <div className="h-3 w-24 bg-slate-200 rounded" />
          <div className="h-7 w-16 bg-slate-100 rounded" />
        </div>
      </div>

      <div className="h-72 bg-white border border-slate-200/80 rounded-xl p-6 space-y-4">
        <div className="h-4 w-44 bg-slate-200 rounded" />
        <div className="space-y-2.5">
          <div className="h-12 w-full bg-slate-100 rounded-lg" />
          <div className="h-12 w-full bg-slate-100 rounded-lg" />
          <div className="h-12 w-full bg-slate-100 rounded-lg" />
        </div>
      </div>
    </div>
  )
}