"use client"

import { cn } from "@/lib/utils"

import { MarkdownEditor } from "./markdown-editor"

export function MarkdownField({
  id,
  value,
  onChange,
  rows = 5,
  placeholder,
  className,
}: {
  id?: string
  value: string
  onChange: (value: string) => void
  rows?: number
  placeholder?: string
  className?: string
}) {
  return (
    <MarkdownEditor
      id={id}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      layout="compact"
      className={cn(rows >= 8 ? "h-96" : "h-72", className)}
    />
  )
}
