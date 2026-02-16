import { Sparkles } from "lucide-react"
import type { ResponseStatus } from "@/store/council"
import StreamingContent from "./streaming-content"

export default function SynthesisPanel({
  text,
  status,
}: {
  text: string
  status: ResponseStatus
}) {
  return (
    <div className="flex flex-col bg-white/[0.03] border border-white/[0.06] rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.06] border-t-2 border-t-amber-400">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-full flex items-center justify-center bg-amber-400/20">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div>
            <h3 className="text-sm font-medium text-white">Synthesis</h3>
            <span className="text-[10px] text-white/30 uppercase tracking-wider font-dot">
              Combined Analysis
            </span>
          </div>
        </div>
        <span className="flex items-center gap-1.5 text-[10px] text-white/40 uppercase tracking-wider font-dot">
          {status === "streaming" && (
            <>
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
              Synthesizing
            </>
          )}
          {status === "complete" && "Complete"}
          {status === "idle" && "Waiting for responses"}
        </span>
      </div>

      {/* Content */}
      {text ? (
        <div className="max-h-[400px]">
          <StreamingContent text={text} streaming={status === "streaming"} />
        </div>
      ) : (
        <div className="flex items-center justify-center py-8 px-4">
          <p className="text-white/15 text-sm text-center italic">
            {status === "streaming"
              ? "Generating synthesis..."
              : "Will synthesize all perspectives once responses are complete"}
          </p>
        </div>
      )}
    </div>
  )
}
