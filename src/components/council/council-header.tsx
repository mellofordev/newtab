import { ArrowLeft, Settings } from "lucide-react"
import type { Persona } from "@/store/personas"
import type { CouncilResponse } from "@/store/council"

export default function CouncilHeader({
  onClose,
  onSettingsClick,
  personas,
  responses,
}: {
  onClose: () => void
  onSettingsClick: () => void
  personas: Persona[]
  responses: CouncilResponse[]
}) {
  return (
    <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.06]">
      <div className="flex items-center gap-4">
        <button
          onClick={onClose}
          className="rounded-full p-2 bg-white/[0.06] text-white/50 transition-all hover:bg-white/10 hover:text-white hover:scale-[1.05] active:scale-[0.95]"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <h1 className="font-dot text-sm text-white tracking-wider uppercase">
          Council
        </h1>

        {/* Status dots */}
        <div className="flex items-center gap-1.5">
          {personas.map((persona) => {
            const response = responses.find(
              (r) => r.personaId === persona.id
            )
            const status = response?.status ?? "idle"

            return (
              <div key={persona.id} className="relative" title={`${persona.name}: ${status}`}>
                <div
                  className="w-2 h-2 rounded-full"
                  style={{
                    backgroundColor: persona.color,
                    opacity: status === "idle" ? 0.3 : 1,
                  }}
                />
                {status === "streaming" && (
                  <div
                    className="absolute inset-0 w-2 h-2 rounded-full animate-ping"
                    style={{ backgroundColor: persona.color, opacity: 0.5 }}
                  />
                )}
              </div>
            )
          })}
        </div>
      </div>

      <button
        onClick={onSettingsClick}
        className="rounded-full p-2 bg-white/[0.06] text-white/40 transition-all hover:bg-white/10 hover:text-white/70"
      >
        <Settings className="w-4 h-4" />
      </button>
    </div>
  )
}
