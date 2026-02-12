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
  addInspo({ url: decodeURIComponent(addInspoUrl) })
  params.delete('add_inspo')
  const clean = params.toString()
  const newUrl = window.location.pathname + (clean ? `?${clean}` : '')
  history.replaceState(null, '', newUrl)
}
