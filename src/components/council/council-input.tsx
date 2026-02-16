import { useState, useRef, useEffect } from "react"
import { Send, Square } from "lucide-react"
import type { Persona } from "@/store/personas"

export default function CouncilInput({
  personas,
  onSend,
  onStop,
  isStreaming,
}: {
  personas: Persona[]
  onSend: (prompt: string) => void
  onStop: () => void
  isStreaming: boolean
}) {
  const [value, setValue] = useState("")
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  // Auto-resize textarea
  useEffect(() => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = "auto"
    el.style.height = `${Math.min(el.scrollHeight, 150)}px`
  }, [value])

  const handleSend = () => {
    const trimmed = value.trim()
    if (!trimmed || isStreaming) return
    onSend(trimmed)
    setValue("")
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="border-t border-white/[0.06] bg-[#0a0a0a] px-6 py-4">
      {/* Active persona chips */}
      <div className="flex items-center gap-2 mb-3">
        {personas.map((p) => (
          <span
            key={p.id}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] uppercase tracking-wider font-dot"
            style={{
              backgroundColor: `${p.color}15`,
              color: p.color,
              border: `1px solid ${p.color}30`,
            }}
          >
            <span
              className="w-1.5 h-1.5 rounded-full"
              style={{ backgroundColor: p.color }}
            />
            {p.name}
          </span>
        ))}
      </div>

      {/* Input area */}
      <div className="flex items-end gap-3 bg-white/[0.04] border border-white/[0.08] rounded-2xl px-4 py-3">
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask the council..."
          rows={1}
          className="flex-1 bg-transparent text-white text-sm outline-none placeholder:text-white/20 resize-none leading-relaxed"
          disabled={isStreaming}
        />
        {isStreaming ? (
          <button
            onClick={onStop}
            className="shrink-0 rounded-full p-2 bg-red-500/20 text-red-400 transition-all hover:bg-red-500/30 active:scale-[0.95]"
          >
            <Square className="w-4 h-4" />
          </button>
        ) : (
          <button
            onClick={handleSend}
            disabled={!value.trim()}
            className="shrink-0 rounded-full p-2 bg-white/10 text-white/50 transition-all hover:bg-white/20 hover:text-white active:scale-[0.95] disabled:opacity-20 disabled:cursor-not-allowed"
          >
            <Send className="w-4 h-4" />
          </button>
        )}
      </div>

      <p className="text-white/15 text-[10px] mt-2 text-center font-dot tracking-wider">
        {isStreaming ? "Streaming responses..." : "Cmd+Enter to send"}
      </p>
    </div>
  )
}
