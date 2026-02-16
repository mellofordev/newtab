import { useState } from "react"
import { useStoreValue } from "@simplestack/store/react"
import { personasStore, getEnabledPersonas } from "@/store/personas"
import { FullPage, FullPageContent } from "@/components/ui/full-page"
import CouncilFullPage from "@/components/council/council-full-page"

export default function CouncilWidget() {
  const [open, setOpen] = useState(false)
  const personas = useStoreValue(personasStore)
  const enabled = getEnabledPersonas(personas)

  return (
    <>
      <div
        className="-m-5 rounded-[20px] flex flex-col min-h-[200px] cursor-pointer select-none bg-[#0a0a0a] border border-white/[0.04] hover:border-white/[0.08] transition-colors"
        onClick={() => setOpen(true)}
      >
        {/* Top section */}
        <div className="flex-1 flex flex-col items-center justify-center gap-4 px-5">
          {/* Persona dots */}
          <div className="flex items-center gap-2">
            {enabled.map((p) => (
              <div
                key={p.id}
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: p.color }}
                title={p.name}
              />
            ))}
          </div>

          {/* Title */}
          <h3 className="font-instrument-serif text-white text-xl italic">
            Council
          </h3>

          {/* Subtitle */}
          <p className="text-white/30 text-[10px] tracking-widest uppercase font-dot">
            {enabled.length} {enabled.length === 1 ? "persona" : "personas"} active
          </p>
        </div>
      </div>

      <FullPage open={open} onOpenChange={setOpen}>
        <FullPageContent showCloseButton={false}>
          <CouncilFullPage onClose={() => setOpen(false)} />
        </FullPageContent>
      </FullPage>
    </>
  )
}
