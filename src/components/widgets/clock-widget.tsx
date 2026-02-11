import { useEffect, useState } from 'react'
import { Settings } from 'lucide-react'

const SUNRISE_HOUR = 6
const SUNSET_HOUR = 18

function getSunPosition(date: Date): number {
  const hours = date.getHours() + date.getMinutes() / 60
  const dayLength = SUNSET_HOUR - SUNRISE_HOUR
  const progress = Math.max(0, Math.min(1, (hours - SUNRISE_HOUR) / dayLength))
  return progress
}

function SunArc({ progress }: { progress: number }) {
  const width = 220
  const height = 70
  const cx = width / 2
  const cy = height - 4
  const rx = 100
  const ry = 55

  // Arc from left to right (semicircle)
  const angle = Math.PI - progress * Math.PI
  const sunX = cx + rx * Math.cos(angle)
  const sunY = cy - ry * Math.sin(angle)

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="mx-auto">
      {/* Dashed arc path */}
      <ellipse
        cx={cx}
        cy={cy}
        rx={rx}
        ry={ry}
        fill="none"
        stroke="white"
        strokeOpacity={0.15}
        strokeWidth={1}
        strokeDasharray="4 4"
        clipPath="url(#topHalf)"
      />
      <defs>
        <clipPath id="topHalf">
          <rect x={0} y={0} width={width} height={cy} />
        </clipPath>
      </defs>
      {/* Sun circle */}
      {progress > 0 && progress < 1 && (
        <>
          <circle cx={sunX} cy={sunY} r={10} fill="#facc15" />
          <circle cx={sunX} cy={sunY} r={16} fill="#facc15" fillOpacity={0.15} />
        </>
      )}
      {/* Horizon line */}
      <line
        x1={cx - rx - 4}
        y1={cy}
        x2={cx + rx + 4}
        y2={cy}
        stroke="white"
        strokeOpacity={0.1}
        strokeWidth={1}
      />
    </svg>
  )
}

export default function ClockWidget() {
  const [time, setTime] = useState(new Date())

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  const hours = time.getHours().toString().padStart(2, '0')
  const minutes = time.getMinutes().toString().padStart(2, '0')

  const dayName = time.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase()
  const month = time.toLocaleDateString('en-US', { month: 'short' }).toUpperCase()
  const day = time.getDate()

  const sunProgress = getSunPosition(time)

  const formatHour = (h: number) => {
    const ampm = h >= 12 ? 'PM' : 'AM'
    const h12 = h % 12 || 12
    return `${h12}:00 ${ampm}`
  }

  return (
    <div className="flex flex-col items-center gap-1 w-full font-dot">
      {/* Settings icon (decorative) */}
      <div className="self-end">
        <Settings className="w-4 h-4 text-white/20" />
      </div>

      {/* Time */}
      <div className="text-5xl text-white tabular-nums tracking-tight">
        {hours}:{minutes}
      </div>

      {/* Date */}
      <div className="text-[10px] text-white/50 tracking-widest mt-0.5 uppercase">
        {dayName}, {month} {day}
      </div>

      {/* Sun arc */}
      <div className="mt-3">
        <SunArc progress={sunProgress} />
      </div>

      {/* Sunrise / Sunset */}
      <div className="flex justify-between w-full px-2 -mt-1">
        <span className="text-[10px] text-white/30">{formatHour(SUNRISE_HOUR)}</span>
        <span className="text-[10px] text-white/30">{formatHour(SUNSET_HOUR)}</span>
      </div>
    </div>
  )
}
