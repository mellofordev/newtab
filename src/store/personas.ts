import { store } from '@simplestack/store'

export type Provider = 'chatgpt' | 'claude' | 'gemini'

export type Persona = {
  id: string
  name: string
  description: string
  provider: Provider
  promptPrefix: string
  color: string
  icon: string
  enabled: boolean
}

const defaultPersonas: Persona[] = [
  {
    id: 'analyst',
    name: 'The Analyst',
    description: 'Data-driven, structured, evidence-based reasoning',
    provider: 'chatgpt',
    promptPrefix:
      'Approach this as a rigorous analyst. Be data-driven, structured, and evidence-based. Provide clear reasoning with supporting logic:\n\n',
    color: '#10b981',
    icon: 'bar-chart',
    enabled: true,
  },
  {
    id: 'creative',
    name: 'The Creative',
    description: 'Lateral-thinking, unconventional perspectives',
    provider: 'claude',
    promptPrefix:
      'Approach this as a creative thinker. Offer lateral-thinking, unconventional perspectives, and novel angles that others might miss:\n\n',
    color: '#d4a574',
    icon: 'sparkles',
    enabled: true,
  },
  {
    id: 'pragmatist',
    name: 'The Pragmatist',
    description: 'Action-oriented, practical, feasibility-focused',
    provider: 'gemini',
    promptPrefix:
      'Approach this as a pragmatist. Be action-oriented, practical, and focused on feasibility. Give concrete, implementable advice:\n\n',
    color: '#6366f1',
    icon: 'target',
    enabled: true,
  },
]

const PERSONAS_KEY = 'COUNCIL_PERSONAS'

const loadFromStorage = (): Persona[] => {
  const stored = localStorage.getItem(PERSONAS_KEY)
  if (stored) {
    try {
      return JSON.parse(stored)
    } catch {
      return defaultPersonas
    }
  }
  return defaultPersonas
}

const saveToStorage = (personas: Persona[]) => {
  localStorage.setItem(PERSONAS_KEY, JSON.stringify(personas))
}

export const personasStore = store<Persona[]>(loadFromStorage())

export const togglePersona = (id: string) => {
  personasStore.set((prev) =>
    prev.map((p) => (p.id === id ? { ...p, enabled: !p.enabled } : p))
  )
  saveToStorage(personasStore.get())
}

export const updatePersona = (id: string, data: Partial<Persona>) => {
  personasStore.set((prev) =>
    prev.map((p) => (p.id === id ? { ...p, ...data } : p))
  )
  saveToStorage(personasStore.get())
}

export const addPersona = (persona: Omit<Persona, 'id'>) => {
  const newPersona: Persona = { ...persona, id: crypto.randomUUID() }
  personasStore.set((prev) => [...prev, newPersona])
  saveToStorage(personasStore.get())
}

export const removePersona = (id: string) => {
  personasStore.set((prev) => prev.filter((p) => p.id !== id))
  saveToStorage(personasStore.get())
}

export const resetPersonas = () => {
  personasStore.set(defaultPersonas)
  saveToStorage(defaultPersonas)
}

export const getEnabledPersonas = (personas: Persona[]): Persona[] => {
  return personas.filter((p) => p.enabled)
}

export const providerUrls: Record<Provider, string> = {
  chatgpt: 'https://chatgpt.com',
  claude: 'https://claude.ai',
  gemini: 'https://gemini.google.com',
}

export const providerLabels: Record<Provider, string> = {
  chatgpt: 'ChatGPT',
  claude: 'Claude',
  gemini: 'Gemini',
}
