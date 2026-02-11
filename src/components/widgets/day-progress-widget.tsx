export default function DayProgressWidget() {
  return (
    <div className="flex flex-col items-center justify-center gap-3 w-full min-h-[120px]">
      {/* Dotted circle */}
      <svg width="56" height="56" viewBox="0 0 56 56">
        <circle
          cx="28"
          cy="28"
          r="24"
          fill="none"
          stroke="white"
          strokeOpacity={0.15}
          strokeWidth={1.5}
          strokeDasharray="3 5"
        />
        <circle
          cx="28"
          cy="28"
          r="4"
          fill="white"
          fillOpacity={0.2}
        />
      </svg>

      <span className="text-xs text-white/30 tracking-widest uppercase font-dot">
        Coming Soon
      </span>
    </div>
  )
}
