import { BarChart3, Sparkles, Target, Check, AlertCircle } from "lucide-react"
import type { Persona } from "@/store/personas"
import type { CouncilResponse, ResponseStatus } from "@/store/council"
import { providerLabels, type Provider } from "@/store/personas"
import StreamingContent from "./streaming-content"

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  "bar-chart": BarChart3,
  sparkles: Sparkles,
  target: Target,
}

function StatusIndicator({ status }: { status: ResponseStatus }) {
  switch (status) {
    case "streaming":
      return (
        <span className="flex items-center gap-1.5 text-[10px] text-white/40 uppercase tracking-wider font-dot">
          <span className="w-1.5 h-1.5 rounded-full bg-white/50 animate-pulse" />
          Thinking
        </span>
      )
    case "complete":
      return (
        <span className="flex items-center gap-1.5 text-[10px] text-white/30 uppercase tracking-wider font-dot">
          <Check className="w-3 h-3" />
          Done
        </span>
      )
    case "error":
      return (
        <span className="flex items-center gap-1.5 text-[10px] text-red-400/70 uppercase tracking-wider font-dot">
          <AlertCircle className="w-3 h-3" />
          Error
        </span>
      )
    default:
      return (
        <span className="text-[10px] text-white/20 uppercase tracking-wider font-dot">
          Waiting
        </span>
      )
  }
}

export default function PersonaPanel({
  persona,
  response,
}: {
  persona: Persona
  response?: CouncilResponse
}) {
  const Icon = iconMap[persona.icon] || Sparkles
  const status = response?.status ?? "idle"
  const text = response?.text ?? ""

  return (
    <div className="flex flex-col bg-white/[0.03] border border-white/[0.06] rounded-2xl overflow-hidden h-[400px]">
      {/* Header */}
      <div
        className="flex items-center justify-between px-4 py-3 border-b border-white/[0.06]"
        style={{ borderTopColor: persona.color, borderTopWidth: 2 }}
      >
        <div className="flex items-center gap-2.5">
          <div
            className="w-7 h-7 rounded-full flex items-center justify-center"
            style={{ backgroundColor: `${persona.color}20` }}
          >
            <Icon className="w-3.5 h-3.5" style={{ color: persona.color }} />
          </div>
          <div>
            <h3 className="text-sm font-medium text-white">{persona.name}</h3>
            <span className="text-[10px] text-white/30 uppercase tracking-wider font-dot">
              {providerLabels[persona.provider as Provider] ?? persona.provider}
            </span>
          </div>
        </div>
        <StatusIndicator status={status} />
      </div>

      {/* Content */}
      {text ? (
        <StreamingContent text={text} streaming={status === "streaming"} />
      ) : (
        <div className="flex-1 flex items-center justify-center px-4">
          {status === "error" && response?.error ? (
            <p className="text-red-400/60 text-sm text-center">
              {response.error}
            </p>
          ) : (
            <p className="text-white/15 text-sm text-center italic">
              {status === "streaming"
                ? "Waiting for response..."
                : persona.description}
            </p>
          )}
        </div>
      )}
    </div>
  )
}
