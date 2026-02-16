import { useState } from "react"
import { useStoreValue } from "@simplestack/store/react"
import {
  personasStore,
  togglePersona,
  updatePersona,
  addPersona,
  removePersona,
  resetPersonas,
  providerLabels,
  type Persona,
  type Provider,
} from "@/store/personas"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { Plus, Trash2, RotateCcw } from "lucide-react"

function PersonaRow({ persona }: { persona: Persona }) {
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(persona.name)
  const [prefix, setPrefix] = useState(persona.promptPrefix)
  const [provider, setProvider] = useState<Provider>(persona.provider)

  const handleSave = () => {
    updatePersona(persona.id, {
      name,
      promptPrefix: prefix,
      provider,
    })
    setEditing(false)
  }

  return (
    <div className="rounded-xl bg-white/[0.04] border border-white/[0.06] p-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {/* Toggle */}
          <button
            onClick={() => togglePersona(persona.id)}
            className={`w-8 h-5 rounded-full transition-colors relative ${
              persona.enabled ? "bg-white/20" : "bg-white/[0.06]"
            }`}
          >
            <span
              className={`absolute top-0.5 w-4 h-4 rounded-full transition-all ${
                persona.enabled
                  ? "left-3.5 bg-white"
                  : "left-0.5 bg-white/30"
              }`}
            />
          </button>

          {/* Color dot + name */}
          <div
            className="w-2.5 h-2.5 rounded-full"
            style={{ backgroundColor: persona.color }}
          />
          {editing ? (
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="bg-white/[0.06] text-white text-sm px-2 py-1 rounded-lg outline-none border border-white/[0.08]"
            />
          ) : (
            <span className="text-sm text-white">{persona.name}</span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {!editing ? (
            <button
              onClick={() => setEditing(true)}
              className="text-[10px] text-white/30 uppercase tracking-wider font-dot hover:text-white/50 transition-colors px-2 py-1"
            >
              Edit
            </button>
          ) : (
            <button
              onClick={handleSave}
              className="text-[10px] text-white/50 uppercase tracking-wider font-dot hover:text-white transition-colors px-2 py-1 bg-white/[0.06] rounded-lg"
            >
              Save
            </button>
          )}
          <button
            onClick={() => removePersona(persona.id)}
            className="p-1.5 rounded-lg text-white/20 hover:text-red-400 hover:bg-red-400/10 transition-all"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {editing && (
        <div className="mt-3 space-y-2 pl-[4.25rem]">
          {/* Provider select */}
          <div>
            <label className="text-[10px] text-white/30 uppercase tracking-wider font-dot block mb-1">
              Provider
            </label>
            <select
              value={provider}
              onChange={(e) => setProvider(e.target.value as Provider)}
              className="bg-white/[0.06] text-white text-xs px-2 py-1.5 rounded-lg outline-none border border-white/[0.08] w-full"
            >
              {(Object.keys(providerLabels) as Provider[]).map((p) => (
                <option key={p} value={p}>
                  {providerLabels[p]}
                </option>
              ))}
            </select>
          </div>

          {/* Prompt prefix */}
          <div>
            <label className="text-[10px] text-white/30 uppercase tracking-wider font-dot block mb-1">
              Prompt Prefix
            </label>
            <textarea
              value={prefix}
              onChange={(e) => setPrefix(e.target.value)}
              rows={3}
              className="bg-white/[0.06] text-white text-xs px-2 py-1.5 rounded-lg outline-none border border-white/[0.08] w-full resize-none"
            />
          </div>
        </div>
      )}

      {!editing && (
        <p className="text-[11px] text-white/20 mt-1.5 pl-[4.25rem]">
          {providerLabels[persona.provider]} &middot; {persona.description}
        </p>
      )}
    </div>
  )
}

export default function PersonaConfig({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const personas = useStoreValue(personasStore)

  const handleAddPersona = () => {
    const colors = ["#f43f5e", "#8b5cf6", "#06b6d4", "#f59e0b", "#84cc16"]
    const color = colors[personas.length % colors.length]

    addPersona({
      name: "New Persona",
      description: "Custom perspective",
      provider: "chatgpt",
      promptPrefix: "Provide your unique perspective on this topic:\n\n",
      color,
      icon: "sparkles",
      enabled: true,
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[80vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle>Persona Settings</DialogTitle>
          <DialogDescription>
            Configure which AI personas participate in council discussions
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto space-y-2 pr-1 -mr-1">
          {personas.map((persona) => (
            <PersonaRow key={persona.id} persona={persona} />
          ))}
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-white/[0.06]">
          <button
            onClick={() => resetPersonas()}
            className="flex items-center gap-1.5 text-[10px] text-white/30 uppercase tracking-wider font-dot hover:text-white/50 transition-colors"
          >
            <RotateCcw className="w-3 h-3" />
            Reset defaults
          </button>

          <button
            onClick={handleAddPersona}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.06] text-white/50 text-[10px] uppercase tracking-wider font-dot hover:bg-white/10 hover:text-white/70 transition-all"
          >
            <Plus className="w-3 h-3" />
            Add persona
          </button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
