import { store } from '@simplestack/store'

export type InspoItem = {
  id: string
  type: 'website' | 'x-post'
  url: string
  title: string
  addedAt: number
}

const INSPO_KEY = 'INSPO_ITEMS'

const loadFromStorage = (): InspoItem[] => {
  const stored = localStorage.getItem(INSPO_KEY)
  if (stored) {
    try {
      return JSON.parse(stored)
    } catch {
      return []
    }
  }
  return []
}

const saveToStorage = (items: InspoItem[]) => {
  localStorage.setItem(INSPO_KEY, JSON.stringify(items))
}

export const inspoStore = store<InspoItem[]>(loadFromStorage())

export const detectInspoType = (url: string): 'website' | 'x-post' => {
  try {
    const host = new URL(url).hostname.replace('www.', '')
    if (host === 'x.com' || host === 'twitter.com') return 'x-post'
  } catch {}
  return 'website'
}

export const extractDomain = (url: string): string => {
  try {
    return new URL(url).hostname.replace('www.', '')
  } catch {
    return url
  }
}

export const addInspo = (input: { url: string; title?: string; type?: 'website' | 'x-post' }) => {
  const items = inspoStore.get()
  if (items.some((item) => item.url === input.url)) return

  const type = input.type ?? detectInspoType(input.url)
  const title = input.title ?? extractDomain(input.url)

  inspoStore.set((prev) => [
    { id: crypto.randomUUID(), type, url: input.url, title, addedAt: Date.now() },
    ...prev,
  ])
  saveToStorage(inspoStore.get())
}

export const removeInspo = (id: string) => {
  inspoStore.set((prev) => prev.filter((item) => item.id !== id))
  saveToStorage(inspoStore.get())
}
