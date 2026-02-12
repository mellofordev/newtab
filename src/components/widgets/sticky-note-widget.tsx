import { useState, useEffect, useRef } from 'react'

const STORAGE_KEY = 'STICKY_NOTE_TEXT'
const MAX_CHARS = 200

export default function StickyNoteWidget() {
  const [text, setText] = useState(() => localStorage.getItem(STORAGE_KEY) ?? '')
  const [editing, setEditing] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, text)
  }, [text])

  useEffect(() => {
    if (editing && textareaRef.current) {
      textareaRef.current.focus()
      textareaRef.current.selectionStart = textareaRef.current.value.length
    }
  }, [editing])

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation()
    setText('')
    setEditing(false)
  }

  return (
    <div
      className="-m-5 rounded-[20px] flex flex-col min-h-[200px] cursor-text select-none"
      style={{ background: 'linear-gradient(180deg, #ffe94a 0%, #ffd600 100%)' }}
      onClick={() => !editing && setEditing(true)}
    >
      {/* Note body */}
      <div className="flex-1 p-5 pb-2">
        {editing ? (
          <textarea
            ref={textareaRef}
            value={text}
            onChange={(e) => {
              if (e.target.value.length <= MAX_CHARS) setText(e.target.value)
            }}
            onBlur={() => setEditing(false)}
            maxLength={MAX_CHARS}
            className="w-full h-full min-h-[140px] bg-transparent resize-none outline-none text-[#8a7a00] placeholder-[#c4aa00]/50 text-lg leading-relaxed"
            placeholder="Tap to write a note..."
          />
        ) : (
          <p className="text-lg leading-relaxed whitespace-pre-wrap break-words">
            {text ? (
              <span className="text-[#8a7a00]">{text}</span>
            ) : (
              <span className="text-[#c4aa00]/50">Tap to write a note...</span>
            )}
          </p>
        )}
      </div>

      {/* Footer */}
      <div className="border-t border-[#e0c200]/40 mx-4" />
      <div className="flex items-center justify-between px-5 py-3 text-sm text-[#c4aa00]/60">
        <span>{text.length}</span>
        {text.length > 0 && (
          <button
            onClick={handleClear}
            className="italic hover:text-[#8a7a00] transition-colors cursor-pointer"
          >
            Clear
          </button>
        )}
      </div>
    </div>
  )
}
