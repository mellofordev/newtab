import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { GripVertical, X } from 'lucide-react'
import { Suspense, useState } from 'react'
import type { WidgetSize } from '@/lib/widget-registry'
import { removeWidget } from '@/store/widget'

const colSpanClasses: Record<WidgetSize, string> = {
  1: 'col-span-1',
  2: 'col-span-2',
  3: 'col-span-3',
}

export default function WidgetCard({
  id,
  colSpan,
  editing,
  children,
}: {
  id: string
  colSpan: WidgetSize
  editing: boolean
  children: React.ReactNode
}) {
  const [hovered, setHovered] = useState(false)
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id, disabled: !editing })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  const showControls = editing && hovered

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`${colSpanClasses[colSpan]} relative group bg-[#1a1a1a]/90 border border-white/[0.06] rounded-[20px] p-5 ${
        isDragging ? 'z-50 opacity-80 scale-[1.02]' : ''
      }`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Drag handle */}
      {editing && (
        <div
          {...attributes}
          {...listeners}
          className={`absolute top-2.5 left-2.5 cursor-grab active:cursor-grabbing rounded-lg p-1 transition-opacity ${
            showControls ? 'opacity-40' : 'opacity-0'
          } hover:opacity-70`}
        >
          <GripVertical className="w-3.5 h-3.5 text-white" />
        </div>
      )}

      {/* Remove button */}
      {editing && (
        <button
          onClick={() => removeWidget(id)}
          className={`absolute top-2.5 right-2.5 rounded-full p-1 transition-all bg-white/10 hover:bg-white/20 hover:scale-[1.15] active:scale-[0.95] ${
            showControls ? 'opacity-40' : 'opacity-0'
          } hover:opacity-70`}
        >
          <X className="w-3 h-3 text-white" />
        </button>
      )}

      <Suspense
        fallback={
          <div className="flex items-center justify-center h-24 text-white/30 text-sm">
            Loading...
          </div>
        }
      >
        {children}
      </Suspense>
    </div>
  )
}
