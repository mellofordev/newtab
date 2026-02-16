// Council Content Script - Claude
// Automates prompt submission and response scraping on claude.ai

;(function () {
  'use strict'

  let currentObserver = null
  let currentPersonaId = null

  function waitForElement(selectors, timeout = 15000) {
    return new Promise((resolve, reject) => {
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

  async function injectPrompt(prompt) {
    // Claude uses a ProseMirror contenteditable editor
    const inputSelectors = [
      'div[contenteditable="true"].ProseMirror',
      'div[contenteditable="true"][data-placeholder]',
      'fieldset div[contenteditable="true"]',
    ]

    const input = await waitForElement(inputSelectors)
    input.focus()

    // Clear existing content
    input.innerHTML = '<p></p>'

    // For ProseMirror, we need to simulate keyboard input
    // Insert text by creating a proper input event
    const paragraph = input.querySelector('p') || input
    paragraph.textContent = prompt

    // Dispatch input events that ProseMirror listens for
    input.dispatchEvent(new Event('input', { bubbles: true }))
    input.dispatchEvent(
      new InputEvent('beforeinput', {
        bubbles: true,
        inputType: 'insertText',
        data: prompt,
      })
    )

    // Alternative: try clipboard paste approach which ProseMirror handles well
    try {
      // Clear and focus
      input.innerHTML = '<p></p>'
      input.focus()

      // Create a paste event with the prompt text
      const clipboardData = new DataTransfer()
      clipboardData.setData('text/plain', prompt)
      const pasteEvent = new ClipboardEvent('paste', {
        bubbles: true,
        cancelable: true,
        clipboardData: clipboardData,
      })
      input.dispatchEvent(pasteEvent)
    } catch {
      // Fallback: just set textContent and dispatch input
      paragraph.textContent = prompt
      input.dispatchEvent(new Event('input', { bubbles: true }))
    }

    await new Promise((r) => setTimeout(r, 300))
  }

  async function clickSend() {
    const sendSelectors = [
      'button[aria-label="Send Message"]',
      'button[data-testid="send-button"]',
      'fieldset button[type="button"]:last-of-type',
    ]

    // Try direct selectors first
    for (const selector of sendSelectors) {
      const btn = document.querySelector(selector)
      if (btn && !btn.disabled) {
        btn.click()
        return
      }
    }

    // Fallback: find send button by looking for arrow/send icon buttons near the input
    const buttons = document.querySelectorAll('fieldset button')
    for (const btn of buttons) {
      const svg = btn.querySelector('svg')
      if (svg && !btn.disabled) {
        // The send button is typically the last enabled button in the fieldset
        btn.click()
        return
      }
    }

    // Last resort: try keyboard shortcut
    const input = document.querySelector('div[contenteditable="true"]')
    if (input) {
      input.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'Enter',
          code: 'Enter',
          bubbles: true,
        })
      )
    }
  }

  function observeResponse(sessionId, personaId) {
    if (currentObserver) {
      currentObserver.disconnect()
      currentObserver = null
    }

    // Count existing assistant messages
    const existingMessages = document.querySelectorAll(
      '[data-is-streaming], .font-claude-message, [class*="assistant"]'
    )
    const existingCount = existingMessages.length

    let lastText = ''
    let doneTimeout = null

    currentObserver = new MutationObserver(() => {
      // Look for the latest assistant response
      // Claude uses various selectors for response blocks
      const responseSelectors = [
        '[data-is-streaming]',
        '.font-claude-message',
        '[class*="assistant-message"]',
      ]

      let responseEl = null
      for (const selector of responseSelectors) {
        const els = document.querySelectorAll(selector)
        if (els.length > 0) {
          responseEl = els[els.length - 1]
          break
        }
      }

      if (!responseEl) {
        // Fallback: look for the last message container that's not from the user
        const allMessages = document.querySelectorAll('[data-test-render-count]')
        if (allMessages.length > 0) {
          responseEl = allMessages[allMessages.length - 1]
        }
      }

      if (!responseEl) return

      const currentText = responseEl.innerText?.trim()
      if (currentText && currentText !== lastText) {
        lastText = currentText
        chrome.runtime.sendMessage({
          action: 'COUNCIL_CHUNK',
          sessionId,
          personaId,
          provider: 'claude',
          text: currentText,
        })

        clearTimeout(doneTimeout)
        doneTimeout = setTimeout(() => {
          // Check if streaming has stopped
          const streamingEl = document.querySelector('[data-is-streaming="true"]')
          if (!streamingEl) {
            currentObserver?.disconnect()
            currentObserver = null
            chrome.runtime.sendMessage({
              action: 'COUNCIL_DONE',
              sessionId,
              personaId,
              provider: 'claude',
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
            provider: 'claude',
            error: err.message || 'Failed to send prompt to Claude',
          })
          sendResponse({ success: false, error: err.message })
        }
      })()

      return true
    }

    if (message.action === 'COUNCIL_STOP') {
      if (currentObserver) {
        currentObserver.disconnect()
        currentObserver = null
      }
      // Try to click stop button
      const stopBtn = document.querySelector('button[aria-label="Stop Response"]')
      if (stopBtn) stopBtn.click()
      sendResponse({ success: true })
    }
  })

  console.log('[Council] Claude content script loaded')
})()
