import { lazy, type ComponentType } from 'react'

export type WidgetSize = 1 | 2 | 3

export type WidgetDefinition = {
  id: string
  name: string
  icon: string
  component: React.LazyExoticComponent<ComponentType>
  colSpan: WidgetSize
}

export const widgetRegistry: WidgetDefinition[] = [
  {
    id: 'clock',
    name: 'Clock',
    icon: '⏱',
    component: lazy(() => import('@/components/widgets/clock-widget')),
    colSpan: 2,
  },
  {
    id: 'weather',
    name: 'Weather',
    icon: '☀',
    component: lazy(() => import('@/components/widgets/weather-widget')),
    colSpan: 1,
  },
  {
    id: 'day-progress',
    name: 'Day Progress',
    icon: '◔',
    component: lazy(() => import('@/components/widgets/day-progress-widget')),
    colSpan: 1,
  },
  {
    id: 'slots',
    name: 'Slots',
    icon: '▦',
    component: lazy(() => import('@/components/widgets/slot-maker')),
    colSpan: 3,
  },
]

export const getWidgetDef = (widgetId: string): WidgetDefinition | undefined => {
  return widgetRegistry.find((w) => w.id === widgetId)
}
