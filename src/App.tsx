
import { SidebarTrigger, useSidebar } from "@/components/ui/sidebar"
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core"
import {
  SortableContext,
  rectSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable"
import { useStoreValue } from "@simplestack/store/react"
import { widgetStore, reorderWidgets } from "@/store/widget"
import { wallpaperStore } from "@/store/wallpaper"
import { getWidgetDef } from "@/lib/widget-registry"
import WidgetCard from "@/components/widgets/widget-card"
import { createElement } from "react"

function App() {
  const { open } = useSidebar()
  const placements = useStoreValue(widgetStore)
  const wallpaper = useStoreValue(wallpaperStore)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  )

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return

    const oldIndex = placements.findIndex((p) => p.id === active.id)
    const newIndex = placements.findIndex((p) => p.id === over.id)
    if (oldIndex === -1 || newIndex === -1) return

    reorderWidgets(arrayMove(placements, oldIndex, newIndex))
  }

  return (
    <div
      className={`fixed inset-0 flex items-start justify-center transition-all duration-200 ease-linear overflow-auto bg-black ${
        open ? 'm-2 rounded-3xl' : ''
      }`}
      style={{
        backgroundImage: wallpaper ? `url(${wallpaper})` : undefined,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        left: open ? '16rem' : '0',
        width: open ? 'calc(100% - 16rem - 1.25rem)' : '100%',
      }}
    >
      <div
        className={`fixed z-50 transition-all duration-200 ease-linear ${
          open ? 'top-6 left-[calc(16rem+1.25rem)]' : 'top-4 left-4'
        }`}
      >
        <SidebarTrigger className="bg-white text-black rounded-3xl w-25">
          <span className="font-instrument-serif">shelf</span>
        </SidebarTrigger>
      </div>

      {/* Widget Canvas */}
      <div className="w-full max-w-4xl px-6 pt-20 pb-10">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={placements.map((p) => p.id)}
            strategy={rectSortingStrategy}
          >
            <div className="grid grid-cols-3 gap-4 auto-rows-auto">
              {placements.map((placement) => {
                const def = getWidgetDef(placement.widgetId)
                if (!def) return null

                return (
                  <WidgetCard
                    key={placement.id}
                    id={placement.id}
                    colSpan={def.colSpan}
                    editing={open}
                  >
                    {createElement(def.component)}
                  </WidgetCard>
                )
              })}
            </div>
          </SortableContext>
        </DndContext>
      </div>
    </div>
  )
}

export default App
