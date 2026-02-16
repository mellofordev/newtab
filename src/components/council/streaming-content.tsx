import { useEffect, useRef } from "react"
import { marked } from "marked"

marked.setOptions({
  breaks: true,
  gfm: true,
})

export default function StreamingContent({
  text,
  streaming = false,
}: {
  text: string
  streaming?: boolean
}) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (containerRef.current && streaming) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight
    }
  }, [text, streaming])

  // Parse markdown, handling partial content gracefully
  const html = (() => {
    try {
      // Close any unclosed code fences for partial streaming
      let content = text
      const fenceCount = (content.match(/```/g) || []).length
      if (fenceCount % 2 !== 0) {
        content += "\n```"
      }
      return marked.parse(content) as string
    } catch {
      return text
    }
  })()

  return (
    <div
      ref={containerRef}
      className="flex-1 overflow-y-auto min-h-0 px-4 pb-4"
    >
      <div
        className="prose-council text-sm text-white/80 leading-relaxed [&_p]:mb-3 [&_p:last-child]:mb-0 [&_h1]:text-lg [&_h1]:font-semibold [&_h1]:text-white [&_h1]:mb-3 [&_h2]:text-base [&_h2]:font-semibold [&_h2]:text-white [&_h2]:mb-2 [&_h3]:text-sm [&_h3]:font-semibold [&_h3]:text-white [&_h3]:mb-2 [&_ul]:mb-3 [&_ul]:pl-4 [&_ul]:list-disc [&_ol]:mb-3 [&_ol]:pl-4 [&_ol]:list-decimal [&_li]:mb-1 [&_code]:bg-white/10 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded [&_code]:text-xs [&_code]:font-mono [&_pre]:bg-white/[0.06] [&_pre]:rounded-lg [&_pre]:p-3 [&_pre]:mb-3 [&_pre]:overflow-x-auto [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_blockquote]:border-l-2 [&_blockquote]:border-white/20 [&_blockquote]:pl-3 [&_blockquote]:italic [&_blockquote]:text-white/50 [&_a]:text-blue-400 [&_a]:underline [&_strong]:text-white [&_strong]:font-semibold"
        dangerouslySetInnerHTML={{ __html: html }}
      />
      {streaming && (
        <span className="inline-block w-2 h-4 bg-white/50 animate-pulse ml-0.5" />
      )}
    </div>
  )
}
