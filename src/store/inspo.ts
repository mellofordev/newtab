import { store } from '@simplestack/store'

export type InspoItem = {
  id: string
  type: 'website' | 'x-post'
  url: string
  title: string
  description?: string
  ogImage?: string
  addedAt: number
  metaFetched?: boolean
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

const updateInspo = (id: string, data: Partial<InspoItem>) => {
  inspoStore.set((prev) =>
    prev.map((item) => (item.id === id ? { ...item, ...data } : item))
  )
  saveToStorage(inspoStore.get())
}

async function fetchMetadata(id: string, url: string) {
  try {
    const res = await fetch(
      `https://api.microlink.io/?url=${encodeURIComponent(url)}`
    )
    if (!res.ok) return

    const json = await res.json()
    if (json.status !== 'success' || !json.data) return

    const { title, description, image } = json.data

    updateInspo(id, {
      title: title || extractDomain(url),
      description: description || undefined,
      ogImage: image?.url || undefined,
      metaFetched: true,
    })
  } catch {
    // Silently fail — keep domain as title
    updateInspo(id, { metaFetched: true })
  }
}

export const addInspo = (input: { url: string; title?: string; type?: 'website' | 'x-post' }) => {
  const items = inspoStore.get()
  if (items.some((item) => item.url === input.url)) return

  const type = input.type ?? detectInspoType(input.url)
  const title = input.title ?? extractDomain(input.url)
  const id = crypto.randomUUID()

  inspoStore.set((prev) => [
    { id, type, url: input.url, title, addedAt: Date.now(), metaFetched: false },
    ...prev,
  ])
  saveToStorage(inspoStore.get())

  // Async fetch OG metadata and update
  fetchMetadata(id, input.url)
}

export const removeInspo = (id: string) => {
  inspoStore.set((prev) => prev.filter((item) => item.id !== id))
  saveToStorage(inspoStore.get())
}

// Re-fetch metadata for items that failed or were added before this feature
export const refetchMissingMetadata = () => {
  const items = inspoStore.get()
  for (const item of items) {
    if (!item.metaFetched) {
      fetchMetadata(item.id, item.url)
    }
  }
}
