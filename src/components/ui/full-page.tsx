import * as React from "react"
import * as DialogPrimitive from "@radix-ui/react-dialog"
import { XIcon } from "lucide-react"

import { cn } from "@/lib/utils"

function FullPage({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Root>) {
  return <DialogPrimitive.Root data-slot="full-page" {...props} />
}

function FullPageTrigger({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Trigger>) {
  return <DialogPrimitive.Trigger data-slot="full-page-trigger" {...props} />
}

function FullPagePortal({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Portal>) {
  return <DialogPrimitive.Portal data-slot="full-page-portal" {...props} />
}

function FullPageClose({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Close>) {
  return <DialogPrimitive.Close data-slot="full-page-close" {...props} />
}

function FullPageContent({
  className,
  children,
  showCloseButton = true,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Content> & {
  showCloseButton?: boolean
}) {
  return (
    <FullPagePortal>
      <DialogPrimitive.Content
        data-slot="full-page-content"
        className={cn(
          "fixed inset-0 z-50 bg-[#0a0a0a] text-white overflow-auto",
          "data-[state=open]:animate-in data-[state=closed]:animate-out",
          "data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
          "data-[state=closed]:scale-95 data-[state=open]:scale-100",
          "duration-200",
          className
        )}
        {...props}
      >
        {children}
        {showCloseButton && (
          <DialogPrimitive.Close
            data-slot="full-page-close"
            className="fixed top-5 right-5 z-[60] rounded-full p-2 bg-white/10 text-white/50 transition-all hover:bg-white/20 hover:text-white hover:scale-[1.1] active:scale-[0.95] focus:outline-none"
          >
            <XIcon className="w-4 h-4" />
            <span className="sr-only">Close</span>
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Content>
    </FullPagePortal>
  )
}

function FullPageTitle({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      data-slot="full-page-title"
      className={cn("font-dot text-sm text-white tracking-wider uppercase leading-none", className)}
      {...props}
    />
  )
}

function FullPageDescription({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description
      data-slot="full-page-description"
      className={cn("text-white/30 text-xs", className)}
      {...props}
    />
  )
}

export {
  FullPage,
  FullPageClose,
  FullPageContent,
  FullPageDescription,
  FullPagePortal,
  FullPageTitle,
  FullPageTrigger,
}
