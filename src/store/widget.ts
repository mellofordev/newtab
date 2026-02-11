import { store } from '@simplestack/store'

export type WidgetPlacement = {
  id: string
  widgetId: string
}

const WIDGETS_KEY = 'WIDGET_PLACEMENTS'

const loadFromStorage = (): WidgetPlacement[] => {
  const stored = localStorage.getItem(WIDGETS_KEY)
  if (stored) {
    try {
      return JSON.parse(stored)
    } catch {
      return []
    }
  }
  // Default widgets
  return [
    { id: crypto.randomUUID(), widgetId: 'clock' },
    { id: crypto.randomUUID(), widgetId: 'slots' },
  ]
}

const saveToStorage = (placements: WidgetPlacement[]) => {
  localStorage.setItem(WIDGETS_KEY, JSON.stringify(placements))
}

export const widgetStore = store<WidgetPlacement[]>(loadFromStorage())

export const addWidget = (widgetId: string) => {
  widgetStore.set((placements) => [
    ...placements,
    { id: crypto.randomUUID(), widgetId },
  ])
  saveToStorage(widgetStore.get())
}

export const removeWidget = (id: string) => {
  widgetStore.set((placements) => placements.filter((p) => p.id !== id))
  saveToStorage(widgetStore.get())
}

export const reorderWidgets = (placements: WidgetPlacement[]) => {
  widgetStore.set(placements)
  saveToStorage(widgetStore.get())
}

export const isWidgetActive = (widgetId: string, placements: WidgetPlacement[]): boolean => {
  return placements.some((p) => p.widgetId === widgetId)
}

export const toggleWidget = (widgetId: string) => {
  const placements = widgetStore.get()
  const existing = placements.find((p) => p.widgetId === widgetId)
  if (existing) {
    removeWidget(existing.id)
  } else {
    addWidget(widgetId)
  }
}
