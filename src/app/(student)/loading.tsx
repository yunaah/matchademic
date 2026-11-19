import React from "react"

export default function StudentLoading() {
  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6 w-full animate-pulse">
      <div className="h-36 rounded-2xl bg-slate-200/70" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="h-24 rounded-xl bg-slate-200/70" />
        <div className="h-24 rounded-xl bg-slate-200/70" />
        <div className="h-24 rounded-xl bg-slate-200/70" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
        <div className="h-64 rounded-xl bg-slate-200/70" />
        <div className="h-64 rounded-xl bg-slate-200/70" />
        <div className="h-64 rounded-xl bg-slate-200/70" />
      </div>
    </div>
  )
}