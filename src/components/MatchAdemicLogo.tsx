import React, { useId } from "react"

export function MatchAdemicIcon({ className = "w-8 h-8" }: { className?: string }) {
  const uid = useId().replace(/:/g, "")
  const boardMaskId = `ma-board-${uid}`
  const leftSplitId = `ma-left-${uid}`
  const rightSplitId = `ma-right-${uid}`

  // Satu jalur kurva puzzle simetris yang membelah papan toga dari kiri-atas ke kanan-bawah
  const puzzleSeamPath =
    "M 45 19 L 54.5 23.3 C 51.2 25.3 51.8 29.7 55.6 31.1 C 59.4 32.5 63.4 30.1 62.6 26.9 L 77.4 33.5 C 80.7 32.1 84.7 34.5 83.9 37.7 C 83.1 40.9 78.6 41.9 76.2 39.2 L 94 47.2"

  return (
    <svg
      viewBox="0 0 140 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="MatchAdemic Logo"
    >
      <defs>
        <linearGradient id={`grad-left-${uid}`} x1="15" y1="36" x2="90" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#77987E" />
          <stop offset="100%" stopColor="#89A58F" />
        </linearGradient>

        <linearGradient id={`grad-right-${uid}`} x1="48" y1="14" x2="124" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#B8C8BC" />
          <stop offset="100%" stopColor="#C9D4CB" />
        </linearGradient>

        <linearGradient id={`grad-cap-${uid}`} x1="36" y1="64" x2="104" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#7B9B82" />
          <stop offset="100%" stopColor="#89A58F" />
        </linearGradient>

        {/* Mask bentuk belah ketupat papan toga dengan sudut sedikit membulat agar halus */}
        <mask id={boardMaskId}>
          <path
            d="M 70 12.5 L 124.5 36.5 L 70 60.5 L 15.5 36.5 Z"
            fill="white"
            stroke="white"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          {/* Garis potong puzzle transparan dengan ketebalan 100% konsisten */}
          <path
            d={puzzleSeamPath}
            stroke="black"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </mask>

        {/* Pembagi sisi kiri (sage tua) */}
        <mask id={leftSplitId}>
          <path
            d={`${puzzleSeamPath} L 98 66 L 10 66 L 10 10 L 45 10 Z`}
            fill="white"
          />
        </mask>

        {/* Pembagi sisi kanan (sage muda) */}
        <mask id={rightSplitId}>
          <path
            d={`${puzzleSeamPath} L 130 50 L 130 8 L 45 8 Z`}
            fill="white"
          />
        </mask>
      </defs>

      {/* Papan Toga Terbelah 2 Warna dengan Sambungan Puzzle Presisi */}
      <g mask={`url(#${boardMaskId})`}>
        <rect
          x="0"
          y="0"
          width="140"
          height="100"
          fill={`url(#grad-left-${uid})`}
          mask={`url(#${leftSplitId})`}
        />
        <rect
          x="0"
          y="0"
          width="140"
          height="100"
          fill={`url(#grad-right-${uid})`}
          mask={`url(#${rightSplitId})`}
        />
      </g>

      {/* Mangkuk Kepala Toga (Dengan Celah V Putih Konsisten di Bawah Papan) */}
      <path
        d="M 36.5 50.2 L 70 64.8 L 103.5 50.2 V 68.5 C 103.5 75.8 88.5 81 70 81 C 51.5 81 36.5 75.8 36.5 68.5 Z"
        fill={`url(#grad-cap-${uid})`}
      />

      {/* Tali Rumbai (Tassel) di Kanan */}
      <path
        d="M 114.5 40.5 V 61.5"
        stroke="#C5D1C7"
        strokeWidth="3.6"
        strokeLinecap="round"
      />
      <circle cx="114.5" cy="63.5" r="3.6" fill="#C5D1C7" />
      <path
        d="M 111.5 66 H 117.5 L 119.5 84.5 H 109.5 L 111.5 66 Z"
        fill="#C5D1C7"
      />
    </svg>
  )
}

export function MatchAdemicLogo({
  size = "md",
  showText = true,
}: {
  size?: "sm" | "md" | "lg"
  showText?: boolean
}) {
  const iconSizes = {
    sm: "w-8 h-6",
    md: "w-11 h-8",
    lg: "w-16 h-12",
  }

  const textSizes = {
    sm: "text-base",
    md: "text-xl",
    lg: "text-3xl",
  }

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <MatchAdemicIcon className={iconSizes[size]} />
      {showText && (
        <span
          className={`font-bold tracking-tight bg-gradient-to-r from-[#6E9176] via-[#7E9E85] to-[#98AD9E] bg-clip-text text-transparent ${textSizes[size]}`}
        >
          MatchAdemic
        </span>
      )}
    </div>
  )
}