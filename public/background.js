// ===== Inspo: Save tab on action click =====

chrome.action.onClicked.addListener(async (tab) => {
  if (!tab.url || tab.url.startsWith('chrome://') || tab.url.startsWith('chrome-extension://')) {
    return
  }

  // Get existing pending items
  const { PENDING_INSPO = [] } = await chrome.storage.local.get('PENDING_INSPO')

  // Skip if already pending
  if (PENDING_INSPO.some((item) => item.url === tab.url)) {
    return
  }

  PENDING_INSPO.push({
    url: tab.url,
    title: tab.title || '',
  })

  await chrome.storage.local.set({ PENDING_INSPO })

  // Show confirmation badge
  chrome.action.setBadgeText({ text: '✓', tabId: tab.id })
  chrome.action.setBadgeBackgroundColor({ color: '#22c55e', tabId: tab.id })
  setTimeout(() => {
    chrome.action.setBadgeText({ text: '', tabId: tab.id })
  }, 2000)
})

// ===== Council: AI Tab Orchestration =====

const PROVIDER_URLS = {
  chatgpt: 'https://chatgpt.com/',
  claude: 'https://claude.ai/new',
  gemini: 'https://gemini.google.com/app',
}

// Track open AI tabs to reuse them
const councilTabs = {}

// Find the newtab page tab to relay messages to
async function findNewtabTab() {
  const tabs = await chrome.tabs.query({})
  return tabs.find(
    (t) => t.url && t.url.startsWith('chrome-extension://') && t.url.includes('index.html')
  )
}

// Get or create a tab for a given provider
async function getOrCreateTab(provider) {
  const url = PROVIDER_URLS[provider]
  if (!url) return null

  // Check if we already have a tab for this provider
  if (councilTabs[provider]) {
    try {
      const tab = await chrome.tabs.get(councilTabs[provider])
      if (tab && tab.url && tab.url.includes(new URL(url).hostname)) {
        // Tab exists and is on the right domain, reload for fresh conversation
        // For Claude, navigate to /new for a fresh chat
        if (provider === 'claude') {
          await chrome.tabs.update(tab.id, { url: 'https://claude.ai/new' })
        }
        return tab
      }
    } catch {
      // Tab no longer exists
      delete councilTabs[provider]
    }
  }

  // Create a new background tab
  const tab = await chrome.tabs.create({ url, active: false })
  councilTabs[provider] = tab.id
  return tab
}

// Wait for a tab to finish loading
function waitForTabLoad(tabId, timeout = 20000) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      chrome.tabs.onUpdated.removeListener(listener)
      reject(new Error('Tab load timeout'))
    }, timeout)

    function listener(updatedTabId, changeInfo) {
      if (updatedTabId === tabId && changeInfo.status === 'complete') {
        clearTimeout(timer)
        chrome.tabs.onUpdated.removeListener(listener)
        resolve()
      }
    }

    // Check if already loaded
    chrome.tabs.get(tabId, (tab) => {
      if (tab && tab.status === 'complete') {
        clearTimeout(timer)
        resolve()
      } else {
        chrome.tabs.onUpdated.addListener(listener)
      }
    })
  })
}

// Handle Council messages
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'COUNCIL_START') {
    handleCouncilStart(message)
    sendResponse({ success: true })
    return false
  }

  // Relay chunk/done/error messages from content scripts to newtab page
  if (
    message.action === 'COUNCIL_CHUNK' ||
    message.action === 'COUNCIL_DONE' ||
    message.action === 'COUNCIL_ERROR'
  ) {
    relayToNewtab(message)
    sendResponse({ success: true })
    return false
  }

  if (message.action === 'COUNCIL_STOP') {
    handleCouncilStop(message)
    sendResponse({ success: true })
    return false
  }
})

async function handleCouncilStart(message) {
  const { prompt, personas, sessionId } = message

  for (const persona of personas) {
    try {
      const tab = await getOrCreateTab(persona.provider)
      if (!tab) {
        await relayToNewtab({
          action: 'COUNCIL_ERROR',
          sessionId,
          personaId: persona.id,
          provider: persona.provider,
          error: `Unknown provider: ${persona.provider}`,
        })
        continue
      }

      // Wait for tab to load
      await waitForTabLoad(tab.id)

      // Give the page a bit more time to fully initialize JS
      await new Promise((r) => setTimeout(r, 2000))

      // Build the full prompt with persona prefix
      const fullPrompt = (persona.promptPrefix || '') + prompt

      // Send prompt to content script
      chrome.tabs.sendMessage(
        tab.id,
        {
          action: 'COUNCIL_SEND_PROMPT',
          prompt: fullPrompt,
          sessionId,
          personaId: persona.id,
        },
        (response) => {
          if (chrome.runtime.lastError) {
            relayToNewtab({
              action: 'COUNCIL_ERROR',
              sessionId,
              personaId: persona.id,
              provider: persona.provider,
              error: `Could not communicate with ${persona.provider}. Make sure you're logged in at ${PROVIDER_URLS[persona.provider]}`,
            })
          }
        }
      )
    } catch (err) {
      await relayToNewtab({
        action: 'COUNCIL_ERROR',
        sessionId,
        personaId: persona.id,
        provider: persona.provider,
        error: err.message || `Failed to open ${persona.provider}`,
      })
    }
  }
}

async function handleCouncilStop(message) {
  // Forward stop to all active council tabs
  for (const [provider, tabId] of Object.entries(councilTabs)) {
    try {
      chrome.tabs.sendMessage(tabId, {
        action: 'COUNCIL_STOP',
        sessionId: message.sessionId,
      })
    } catch {
      // Tab may not exist
    }
  }
}

async function relayToNewtab(message) {
  const newtab = await findNewtabTab()
  if (newtab) {
    try {
      chrome.tabs.sendMessage(newtab.id, message)
    } catch {
      // newtab might not be ready
    }
  }
}
