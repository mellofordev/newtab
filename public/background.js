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
