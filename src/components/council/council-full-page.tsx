import { useState, useEffect, useCallback, useRef } from "react"
import { useStoreValue } from "@simplestack/store/react"
import { personasStore, getEnabledPersonas } from "@/store/personas"
import type { Persona } from "@/store/personas"
import type { CouncilResponse, ResponseStatus } from "@/store/council"
import {
  councilStore,
  createSession,
  updateResponse,
  setSynthesis,
  getActiveSession,
} from "@/store/council"
import CouncilHeader from "./council-header"
import PersonaPanel from "./persona-panel"
import CouncilInput from "./council-input"
import SynthesisPanel from "./synthesis-panel"
import PersonaConfig from "./persona-config"

export default function CouncilFullPage({ onClose }: { onClose: () => void }) {
  const personas = useStoreValue(personasStore)
  const councilState = useStoreValue(councilStore)
  const activeSession = getActiveSession(councilState)
  const enabledPersonas = getEnabledPersonas(personas)

  const [configOpen, setConfigOpen] = useState(false)
  const [isStreaming, setIsStreaming] = useState(false)
  const [localResponses, setLocalResponses] = useState<CouncilResponse[]>([])
  const [synthesisText, setSynthesisText] = useState("")
  const [synthesisStatus, setSynthesisStatus] = useState<ResponseStatus>("idle")
  const sessionIdRef = useRef<string | null>(null)
  const listenerCleanupRef = useRef<(() => void) | null>(null)

  // Clean up message listener on unmount
  useEffect(() => {
    return () => {
      listenerCleanupRef.current?.()
    }
  }, [])

  // Check if all responses are complete for synthesis trigger
  const checkAllComplete = useCallback(
    (responses: CouncilResponse[]) => {
      const allDone = responses.every(
        (r) => r.status === "complete" || r.status === "error"
      )
      const hasContent = responses.some((r) => r.text.length > 0)
      return allDone && hasContent
    },
    []
  )

  // Trigger synthesis after all responses complete
  const triggerSynthesis = useCallback(
    (responses: CouncilResponse[], sessionId: string) => {
      setSynthesisStatus("streaming")

      // Build synthesis prompt from all responses
      const responseSummaries = responses
        .filter((r) => r.text.length > 0)
        .map((r) => {
          const persona = enabledPersonas.find((p) => p.id === r.personaId)
          return `**${persona?.name ?? r.personaId}**:\n${r.text}`
        })
        .join("\n\n---\n\n")

      const synthesisPrompt = `Given these perspectives from multiple AI assistants on the same question, provide a synthesized final answer that weighs all viewpoints, identifies areas of agreement and disagreement, and provides a balanced conclusion:\n\n${responseSummaries}`

      // Find the synthesis provider (prefer Claude, fallback to first available)
      const synthesisPersona =
        enabledPersonas.find((p) => p.provider === "claude") ??
        enabledPersonas[0]

      if (!synthesisPersona) {
        setSynthesisStatus("error")
        return
      }

      // Send synthesis request via chrome messaging
      try {
        chrome.runtime.sendMessage(
          {
            action: "COUNCIL_START",
            prompt: synthesisPrompt,
            personas: [
              {
                id: "__synthesis__",
                provider: synthesisPersona.provider,
                promptPrefix: "",
              },
            ],
            sessionId,
            isSynthesis: true,
          },
          () => {
            if (chrome.runtime.lastError) {
              setSynthesisStatus("error")
            }
          }
        )
      } catch {
        setSynthesisStatus("error")
      }
    },
    [enabledPersonas]
  )

  const setupMessageListener = useCallback(
    (sessionId: string) => {
      // Remove previous listener
      listenerCleanupRef.current?.()

      const handler = (message: Record<string, unknown>) => {
        if (
          message.action === "COUNCIL_CHUNK" &&
          message.sessionId === sessionId
        ) {
          const personaId = message.personaId as string
          const text = message.text as string

          if (personaId === "__synthesis__") {
            setSynthesisText(text)
            return
          }

          setLocalResponses((prev) =>
            prev.map((r) =>
              r.personaId === personaId
                ? { ...r, text, status: "streaming" as ResponseStatus }
                : r
            )
          )
          updateResponse(sessionId, personaId, { text, status: "streaming" })
        }

        if (
          message.action === "COUNCIL_DONE" &&
          message.sessionId === sessionId
        ) {
          const personaId = message.personaId as string

          if (personaId === "__synthesis__") {
            setSynthesisStatus("complete")
            const finalText = synthesisText || (message.text as string) || ""
            setSynthesis(sessionId, finalText, "complete")
            return
          }

          setLocalResponses((prev) => {
            const updated = prev.map((r) =>
              r.personaId === personaId
                ? { ...r, status: "complete" as ResponseStatus }
                : r
            )
            updateResponse(sessionId, personaId, { status: "complete" })

            // Check if all done to trigger synthesis
            if (checkAllComplete(updated)) {
              setIsStreaming(false)
              triggerSynthesis(updated, sessionId)
            }

            return updated
          })
        }

        if (
          message.action === "COUNCIL_ERROR" &&
          message.sessionId === sessionId
        ) {
          const personaId = message.personaId as string
          const error = (message.error as string) || "Failed to get response"

          if (personaId === "__synthesis__") {
            setSynthesisStatus("error")
            return
          }

          setLocalResponses((prev) => {
            const updated = prev.map((r) =>
              r.personaId === personaId
                ? { ...r, status: "error" as ResponseStatus, error }
                : r
            )
            updateResponse(sessionId, personaId, { status: "error", error })

            if (checkAllComplete(updated)) {
              setIsStreaming(false)
              // Still try synthesis with whatever we got
              if (updated.some((r) => r.text.length > 0)) {
                triggerSynthesis(updated, sessionId)
              }
            }

            return updated
          })
        }
      }

      chrome.runtime.onMessage.addListener(handler)
      listenerCleanupRef.current = () => {
        chrome.runtime.onMessage.removeListener(handler)
      }
    },
    [checkAllComplete, triggerSynthesis, synthesisText]
  )

  const handleSend = useCallback(
    (prompt: string) => {
      if (enabledPersonas.length === 0) return

      // Create session
      const personaIds = enabledPersonas.map((p) => p.id)
      const sessionId = createSession(prompt, personaIds)
      sessionIdRef.current = sessionId

      // Init local responses
      const initialResponses: CouncilResponse[] = enabledPersonas.map((p) => ({
        provider: p.provider,
        personaId: p.id,
        text: "",
        status: "streaming" as ResponseStatus,
      }))
      setLocalResponses(initialResponses)
      setIsStreaming(true)
      setSynthesisText("")
      setSynthesisStatus("idle")

      // Update store with streaming status
      for (const persona of enabledPersonas) {
        updateResponse(sessionId, persona.id, {
          provider: persona.provider,
          status: "streaming",
        })
      }

      // Setup message listener
      setupMessageListener(sessionId)

      // Send to background
      const personaPayloads = enabledPersonas.map((p) => ({
        id: p.id,
        provider: p.provider,
        promptPrefix: p.promptPrefix,
      }))

      try {
        chrome.runtime.sendMessage(
          {
            action: "COUNCIL_START",
            prompt,
            personas: personaPayloads,
            sessionId,
          },
          () => {
            if (chrome.runtime.lastError) {
              console.warn("Council: Failed to send message to background", chrome.runtime.lastError)
              // Mark all as error
              setLocalResponses((prev) =>
                prev.map((r) => ({
                  ...r,
                  status: "error" as ResponseStatus,
                  error: "Extension communication failed. Make sure the extension is properly loaded.",
                }))
              )
              setIsStreaming(false)
            }
          }
        )
      } catch {
        setLocalResponses((prev) =>
          prev.map((r) => ({
            ...r,
            status: "error" as ResponseStatus,
            error: "Extension communication failed. Make sure the extension is properly loaded.",
          }))
        )
        setIsStreaming(false)
      }
    },
    [enabledPersonas, setupMessageListener]
  )

  const handleStop = useCallback(() => {
    if (sessionIdRef.current) {
      try {
        chrome.runtime.sendMessage({
          action: "COUNCIL_STOP",
          sessionId: sessionIdRef.current,
        })
      } catch {
        // ignore
      }
    }
    setIsStreaming(false)
    setLocalResponses((prev) =>
      prev.map((r) =>
        r.status === "streaming"
          ? { ...r, status: "complete" as ResponseStatus }
          : r
      )
    )
  }, [])

  // Use local responses during streaming, or session responses for persisted data
  const displayResponses =
    localResponses.length > 0
      ? localResponses
      : activeSession?.responses ?? []

  const displaySynthesisText =
    synthesisText || activeSession?.synthesizedResponse || ""
  const displaySynthesisStatus =
    synthesisStatus !== "idle"
      ? synthesisStatus
      : activeSession?.synthesisStatus ?? "idle"

  // Grid columns based on persona count
  const gridCols =
    enabledPersonas.length <= 2
      ? "grid-cols-2"
      : enabledPersonas.length === 3
        ? "grid-cols-3"
        : "grid-cols-2 lg:grid-cols-4"

  return (
    <div className="flex flex-col h-screen">
      <CouncilHeader
        onClose={onClose}
        onSettingsClick={() => setConfigOpen(true)}
        personas={enabledPersonas}
        responses={displayResponses}
      />

      {/* Main content area */}
      <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
        {/* Prompt display */}
        {(activeSession?.prompt ||
          (displayResponses.length > 0 && displayResponses[0].text)) && (
          <div className="text-center">
            <p className="text-white/40 text-xs font-dot tracking-wider uppercase mb-2">
              Prompt
            </p>
            <p className="text-white text-base max-w-2xl mx-auto">
              {activeSession?.prompt}
            </p>
          </div>
        )}

        {/* Persona panels grid */}
        {displayResponses.length > 0 && (
          <div className={`grid ${gridCols} gap-4`}>
            {enabledPersonas.map((persona) => {
              const response = displayResponses.find(
                (r) => r.personaId === persona.id
              )
              return (
                <PersonaPanel
                  key={persona.id}
                  persona={persona}
                  response={response}
                />
              )
            })}
          </div>
        )}

        {/* Synthesis panel */}
        {(displaySynthesisText || displaySynthesisStatus !== "idle") && (
          <SynthesisPanel
            text={displaySynthesisText}
            status={displaySynthesisStatus}
          />
        )}

        {/* Empty state */}
        {displayResponses.length === 0 && (
          <div className="flex-1 flex flex-col items-center justify-center gap-4 pt-20">
            <div className="flex items-center gap-2">
              {enabledPersonas.map((p) => (
                <div
                  key={p.id}
                  className="w-4 h-4 rounded-full"
                  style={{ backgroundColor: p.color, opacity: 0.5 }}
                />
              ))}
            </div>
            <h2 className="font-instrument-serif text-white/30 text-2xl italic">
              Ask the Council
            </h2>
            <p className="text-white/15 text-sm max-w-md text-center">
              Your prompt will be sent to {enabledPersonas.length} AI personas
              simultaneously. Each brings a unique perspective, and a synthesis
              will be generated automatically.
            </p>
          </div>
        )}
      </div>

      {/* Input bar */}
      <CouncilInput
        personas={enabledPersonas}
        onSend={handleSend}
        onStop={handleStop}
        isStreaming={isStreaming}
      />

      {/* Config dialog */}
      <PersonaConfig open={configOpen} onOpenChange={setConfigOpen} />
    </div>
  )
}
