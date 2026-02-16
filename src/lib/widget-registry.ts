import { lazy, type ComponentType } from 'react'
import { Clock, CloudSun, CircleDashed, StickyNote, LayoutGrid, Lightbulb, Users, type LucideIcon } from 'lucide-react'

export type WidgetSize = 1 | 2 | 3

export type WidgetDefinition = {
  id: string
  name: string
  icon: LucideIcon
  component: React.LazyExoticComponent<ComponentType>
  colSpan: WidgetSize
}

export const widgetRegistry: WidgetDefinition[] = [
  {
    id: 'clock',
    name: 'Clock',
    icon: Clock,
    component: lazy(() => import('@/components/widgets/clock-widget')),
    colSpan: 2,
  },
  {
    id: 'weather',
    name: 'Weather',
    icon: CloudSun,
    component: lazy(() => import('@/components/widgets/weather-widget')),
    colSpan: 1,
  },
  {
    id: 'day-progress',
    name: 'Day Progress',
    icon: CircleDashed,
    component: lazy(() => import('@/components/widgets/day-progress-widget')),
    colSpan: 1,
  },
  {
    id: 'sticky-note',
    name: 'Sticky Note',
    icon: StickyNote,
    component: lazy(() => import('@/components/widgets/sticky-note-widget')),
    colSpan: 1,
  },
  {
    id: 'slots',
    name: 'Slots',
    icon: LayoutGrid,
    component: lazy(() => import('@/components/widgets/slot-maker')),
    colSpan: 3,
  },
  {
    id: 'inspo',
    name: 'Inspo',
    icon: Lightbulb,
    component: lazy(() => import('@/components/widgets/inspo-widget')),
    colSpan: 1,
  },
  {
    id: 'council',
    name: 'Council',
    icon: Users,
    component: lazy(() => import('@/components/widgets/council-widget')),
    colSpan: 1,
  },
]

export const getWidgetDef = (widgetId: string): WidgetDefinition | undefined => {
  return widgetRegistry.find((w) => w.id === widgetId)
}
