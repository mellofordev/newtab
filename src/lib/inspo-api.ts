import { addInspo } from '@/store/inspo'

declare global {
  interface Window {
    __inspo: {
      add: (input: { url: string; title?: string; type?: 'website' | 'x-post' }) => void
    }
  }
}

// Register global API
window.__inspo = {
  add: (input) => addInspo(input),
}

// Auto-add from query param
const params = new URLSearchParams(window.location.search)
const addInspoUrl = params.get('add_inspo')
if (addInspoUrl) {
  const title = params.get('add_inspo_title') || undefined
  addInspo({ url: decodeURIComponent(addInspoUrl), title })
  params.delete('add_inspo')
  params.delete('add_inspo_title')
  const clean = params.toString()
  const newUrl = window.location.pathname + (clean ? `?${clean}` : '')
  history.replaceState(null, '', newUrl)
}

// Pick up pending items saved by the extension toolbar icon
export async function flushPendingInspo() {
  if (typeof chrome === 'undefined' || !chrome.storage?.local) return

  const result = await chrome.storage.local.get('PENDING_INSPO')
  const pending = (result.PENDING_INSPO ?? []) as Array<{ url: string; title?: string }>
  if (pending.length === 0) return

  for (const item of pending) {
    addInspo({ url: item.url, title: item.title || undefined })
  }

  await chrome.storage.local.remove('PENDING_INSPO')
}

// Flush on initial load
flushPendingInspo()
