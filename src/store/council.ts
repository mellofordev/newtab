import { store } from '@simplestack/store'

export type ResponseStatus = 'idle' | 'streaming' | 'complete' | 'error'

export type CouncilResponse = {
  provider: string
  personaId: string
  text: string
  status: ResponseStatus
  error?: string
}

export type CouncilSession = {
  id: string
  prompt: string
  responses: CouncilResponse[]
  synthesizedResponse?: string
  synthesisStatus?: ResponseStatus
  createdAt: number
}

export type CouncilState = {
  sessions: CouncilSession[]
  activeSessionId: string | null
}

const COUNCIL_KEY = 'COUNCIL_SESSIONS'

const loadFromStorage = (): CouncilState => {
  const stored = localStorage.getItem(COUNCIL_KEY)
  if (stored) {
    try {
      return JSON.parse(stored)
    } catch {
      return { sessions: [], activeSessionId: null }
    }
  }
  return { sessions: [], activeSessionId: null }
}

const saveToStorage = (state: CouncilState) => {
  localStorage.setItem(COUNCIL_KEY, JSON.stringify(state))
}

export const councilStore = store<CouncilState>(loadFromStorage())

export const createSession = (prompt: string, personaIds: string[]): string => {
  const id = crypto.randomUUID()
  const session: CouncilSession = {
    id,
    prompt,
    responses: personaIds.map((personaId) => ({
      provider: '',
      personaId,
      text: '',
      status: 'idle',
    })),
    createdAt: Date.now(),
  }

  councilStore.set((prev) => ({
    sessions: [session, ...prev.sessions],
    activeSessionId: id,
  }))
  saveToStorage(councilStore.get())
  return id
}

export const updateResponse = (
  sessionId: string,
  personaId: string,
  data: Partial<CouncilResponse>
) => {
  councilStore.set((prev) => ({
    ...prev,
    sessions: prev.sessions.map((s) =>
      s.id === sessionId
        ? {
            ...s,
            responses: s.responses.map((r) =>
              r.personaId === personaId ? { ...r, ...data } : r
            ),
          }
        : s
    ),
  }))
  saveToStorage(councilStore.get())
}

export const setSynthesis = (
  sessionId: string,
  text: string,
  status: ResponseStatus = 'complete'
) => {
  councilStore.set((prev) => ({
    ...prev,
    sessions: prev.sessions.map((s) =>
      s.id === sessionId
        ? { ...s, synthesizedResponse: text, synthesisStatus: status }
        : s
    ),
  }))
  saveToStorage(councilStore.get())
}

export const setActiveSession = (sessionId: string | null) => {
  councilStore.set((prev) => ({
    ...prev,
    activeSessionId: sessionId,
  }))
}

export const clearSession = (sessionId: string) => {
  councilStore.set((prev) => ({
    ...prev,
    sessions: prev.sessions.filter((s) => s.id !== sessionId),
    activeSessionId:
      prev.activeSessionId === sessionId ? null : prev.activeSessionId,
  }))
  saveToStorage(councilStore.get())
}

export const getActiveSession = (state: CouncilState): CouncilSession | undefined => {
  return state.sessions.find((s) => s.id === state.activeSessionId)
}
