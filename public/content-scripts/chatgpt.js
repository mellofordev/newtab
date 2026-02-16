// Council Content Script - ChatGPT
// Automates prompt submission and response scraping on chatgpt.com

;(function () {
  'use strict'

  let currentObserver = null
  let currentPersonaId = null

  function waitForElement(selectors, timeout = 15000) {
    return new Promise((resolve, reject) => {
      // Check if already exists
      for (const selector of selectors) {
        const el = document.querySelector(selector)
        if (el) return resolve(el)
      }

      const observer = new MutationObserver(() => {
        for (const selector of selectors) {
          const el = document.querySelector(selector)
          if (el) {
            observer.disconnect()
            resolve(el)
            return
          }
        }
      })

      observer.observe(document.body, { childList: true, subtree: true })

      setTimeout(() => {
        observer.disconnect()
        reject(new Error('Timeout waiting for element: ' + selectors.join(', ')))
      }, timeout)
    })
  }

  function setNativeValue(element, value) {
    const nativeInputValueSetter = Object.getOwnPropertyDescriptor(
      window.HTMLTextAreaElement.prototype,
      'value'
    )?.set || Object.getOwnPropertyDescriptor(
      window.HTMLInputElement.prototype,
      'value'
    )?.set

    if (nativeInputValueSetter) {
      nativeInputValueSetter.call(element, value)
    } else {
      element.value = value
    }

    element.dispatchEvent(new Event('input', { bubbles: true }))
    element.dispatchEvent(new Event('change', { bubbles: true }))
  }

  async function injectPrompt(prompt) {
    // ChatGPT uses a contenteditable div or textarea for the prompt
    const inputSelectors = [
      '#prompt-textarea',
      'textarea[data-id="root"]',
      'div[contenteditable="true"][id="prompt-textarea"]',
    ]

    const input = await waitForElement(inputSelectors)

    if (input.tagName === 'TEXTAREA') {
      setNativeValue(input, prompt)
    } else {
      // contenteditable div
      input.focus()
      input.innerHTML = ''
      // Use execCommand for contenteditable
      document.execCommand('insertText', false, prompt)
      input.dispatchEvent(new Event('input', { bubbles: true }))
    }

    // Small delay to let React state update
    await new Promise((r) => setTimeout(r, 300))
  }

  async function clickSend() {
    const sendSelectors = [
      '[data-testid="send-button"]',
      'button[aria-label="Send prompt"]',
      'button[data-testid="send-button"]',
    ]

    const sendBtn = await waitForElement(sendSelectors, 5000)
    sendBtn.click()
  }

  function getLastAssistantResponse() {
    // Find the last assistant message's markdown content
    const messages = document.querySelectorAll(
      '[data-message-author-role="assistant"]'
    )
    if (messages.length === 0) return ''

    const lastMessage = messages[messages.length - 1]
    const markdown = lastMessage.querySelector('.markdown')
    return markdown ? markdown.innerText : lastMessage.innerText
  }

  function observeResponse(sessionId, personaId) {
    // Disconnect any previous observer
    if (currentObserver) {
      currentObserver.disconnect()
      currentObserver = null
    }

    // Count existing assistant messages so we know which is new
    const existingCount = document.querySelectorAll(
      '[data-message-author-role="assistant"]'
    ).length

    let lastText = ''
    let doneTimeout = null

    currentObserver = new MutationObserver(() => {
      const messages = document.querySelectorAll(
        '[data-message-author-role="assistant"]'
      )

      if (messages.length <= existingCount) return

      const lastMessage = messages[messages.length - 1]
      const markdown = lastMessage.querySelector('.markdown')
      const currentText = markdown ? markdown.innerText : lastMessage.innerText

      if (currentText && currentText !== lastText) {
        lastText = currentText
        chrome.runtime.sendMessage({
          action: 'COUNCIL_CHUNK',
          sessionId,
          personaId,
          provider: 'chatgpt',
          text: currentText,
        })

        // Reset done detection - if no new text in 3 seconds, consider complete
        clearTimeout(doneTimeout)
        doneTimeout = setTimeout(() => {
          // Check if the stop generating button is gone
          const stopBtn = document.querySelector(
            'button[aria-label="Stop generating"]'
          )
          if (!stopBtn) {
            currentObserver?.disconnect()
            currentObserver = null
            chrome.runtime.sendMessage({
              action: 'COUNCIL_DONE',
              sessionId,
              personaId,
              provider: 'chatgpt',
              text: lastText,
            })
          }
        }, 3000)
      }
    })

    currentObserver.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
    })
  }

  // Listen for messages from background script
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.action === 'COUNCIL_SEND_PROMPT') {
      currentPersonaId = message.personaId

      ;(async () => {
        try {
          await injectPrompt(message.prompt)
          await clickSend()
          observeResponse(message.sessionId, message.personaId)
          sendResponse({ success: true })
        } catch (err) {
          chrome.runtime.sendMessage({
            action: 'COUNCIL_ERROR',
            sessionId: message.sessionId,
            personaId: message.personaId,
            provider: 'chatgpt',
            error: err.message || 'Failed to send prompt to ChatGPT',
          })
          sendResponse({ success: false, error: err.message })
        }
      })()

      // Return true for async sendResponse
      return true
    }

    if (message.action === 'COUNCIL_STOP') {
      if (currentObserver) {
        currentObserver.disconnect()
        currentObserver = null
      }
      // Try to click stop button
      const stopBtn = document.querySelector(
        'button[aria-label="Stop generating"]'
      )
      if (stopBtn) stopBtn.click()
      sendResponse({ success: true })
    }
  })

  console.log('[Council] ChatGPT content script loaded')
})()
