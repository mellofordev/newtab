// Council Content Script - Gemini
// Automates prompt submission and response scraping on gemini.google.com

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

  function setNativeValue(element, value) {
    const nativeInputValueSetter =
      Object.getOwnPropertyDescriptor(
        window.HTMLTextAreaElement.prototype,
        'value'
      )?.set ||
      Object.getOwnPropertyDescriptor(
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
    // Gemini uses various input elements including web components
    const inputSelectors = [
      'rich-textarea .ql-editor',
      'rich-textarea textarea',
      '.text-input-field textarea',
      'textarea[aria-label="Enter a prompt here"]',
      '.input-area textarea',
    ]

    let input = null

    // Try to find a regular textarea or contenteditable element
    for (const selector of inputSelectors) {
      input = document.querySelector(selector)
      if (input) break
    }

    // Fallback: look inside shadow DOMs for rich-textarea
    if (!input) {
      const richTextarea = document.querySelector('rich-textarea')
      if (richTextarea?.shadowRoot) {
        input = richTextarea.shadowRoot.querySelector('textarea') ||
          richTextarea.shadowRoot.querySelector('.ql-editor') ||
          richTextarea.shadowRoot.querySelector('[contenteditable]')
      }
    }

    // Last fallback: any visible textarea
    if (!input) {
      input = await waitForElement(['textarea', '[contenteditable="true"]'])
    }

    if (input.tagName === 'TEXTAREA' || input.tagName === 'INPUT') {
      input.focus()
      setNativeValue(input, prompt)
    } else {
      // contenteditable
      input.focus()
      input.innerText = prompt
      input.dispatchEvent(new Event('input', { bubbles: true }))
    }

    await new Promise((r) => setTimeout(r, 300))
  }

  async function clickSend() {
    const sendSelectors = [
      'button[aria-label="Send message"]',
      '.send-button',
      'button.send-button',
      'mat-icon[data-mat-icon-name="send"]',
    ]

    // Try direct selectors
    for (const selector of sendSelectors) {
      const btn = document.querySelector(selector)
      if (btn) {
        btn.click()
        return
      }
    }

    // Try finding buttons with send-related icons
    const buttons = document.querySelectorAll('button')
    for (const btn of buttons) {
      const ariaLabel = btn.getAttribute('aria-label') || ''
      if (ariaLabel.toLowerCase().includes('send') || ariaLabel.toLowerCase().includes('submit')) {
        btn.click()
        return
      }
    }

    // Fallback: find a mat-icon parent button
    const matIcons = document.querySelectorAll('mat-icon')
    for (const icon of matIcons) {
      if (icon.textContent?.trim() === 'send' || icon.getAttribute('data-mat-icon-name') === 'send') {
        const btn = icon.closest('button')
        if (btn) {
          btn.click()
          return
        }
      }
    }

    // Last resort: press Enter in the textarea
    const textarea = document.querySelector('textarea')
    if (textarea) {
      textarea.dispatchEvent(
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

    // Count existing response turns
    const existingResponses = document.querySelectorAll(
      'model-response, .model-response-text, [class*="response-container"]'
    )
    const existingCount = existingResponses.length

    let lastText = ''
    let doneTimeout = null

    currentObserver = new MutationObserver(() => {
      // Look for model response elements
      const responseSelectors = [
        'model-response',
        '.model-response-text',
        '[class*="response-container"] .markdown',
        'message-content',
      ]

      let responseEl = null
      for (const selector of responseSelectors) {
        const els = document.querySelectorAll(selector)
        if (els.length > 0) {
          responseEl = els[els.length - 1]
          break
        }
      }

      if (!responseEl) return

      // Get text content, checking for nested markdown
      const markdownEl = responseEl.querySelector('.markdown-main-panel') ||
        responseEl.querySelector('.markdown') ||
        responseEl
      const currentText = markdownEl.innerText?.trim()

      if (currentText && currentText !== lastText) {
        lastText = currentText
        chrome.runtime.sendMessage({
          action: 'COUNCIL_CHUNK',
          sessionId,
          personaId,
          provider: 'gemini',
          text: currentText,
        })

        clearTimeout(doneTimeout)
        doneTimeout = setTimeout(() => {
          // Check if streaming has stopped - look for stop button absence
          const stopBtn = document.querySelector(
            'button[aria-label="Stop generating"]'
          )
          const isLoading = document.querySelector(
            '.loading-indicator, .response-loading, mat-progress-bar'
          )
          if (!stopBtn && !isLoading) {
            currentObserver?.disconnect()
            currentObserver = null
            chrome.runtime.sendMessage({
              action: 'COUNCIL_DONE',
              sessionId,
              personaId,
              provider: 'gemini',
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
            provider: 'gemini',
            error: err.message || 'Failed to send prompt to Gemini',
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
      const stopBtn = document.querySelector(
        'button[aria-label="Stop generating"]'
      )
      if (stopBtn) stopBtn.click()
      sendResponse({ success: true })
    }
  })

  console.log('[Council] Gemini content script loaded')
})()
