"use client"

import { ArrowUpIcon, SquareIcon } from "lucide-react"

import { Button } from "@/components/ui/button"

import { MAX_MESSAGE_LENGTH } from "../limits"

export function ChatComposer({
  value,
  onChange,
  onSubmit,
  onStop,
  isBusy,
  disabled,
  placeholder,
  label,
  sendLabel,
  stopLabel,
  hint,
}: {
  value: string
  onChange: (value: string) => void
  onSubmit: () => void
  onStop: () => void
  isBusy: boolean
  disabled: boolean
  placeholder: string
  label: string
  sendLabel: string
  stopLabel: string
  hint: string
}) {
  return (
    <form
      className="screen-line-top flex flex-col gap-2 p-3"
      onSubmit={(event) => {
        event.preventDefault()
        onSubmit()
      }}
    >
      <label className="sr-only" htmlFor="space-chat-input">
        {label}
      </label>
      <div className="flex items-end gap-2">
        <textarea
          id="space-chat-input"
          rows={1}
          value={value}
          disabled={disabled}
          maxLength={MAX_MESSAGE_LENGTH}
          placeholder={placeholder}
          className="field-sizing-content max-h-36 min-h-10 flex-1 resize-none rounded-lg border border-input bg-transparent px-3 py-2.5 text-base shadow-xs outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm dark:bg-input/30"
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={(event) => {
            if (
              event.key === "Enter" &&
              !event.shiftKey &&
              !event.nativeEvent.isComposing
            ) {
              event.preventDefault()
              onSubmit()
            }
          }}
        />
        {isBusy ? (
          <Button
            type="button"
            variant="secondary"
            size="icon-sm"
            aria-label={stopLabel}
            onClick={onStop}
          >
            <SquareIcon />
          </Button>
        ) : (
          <Button
            type="submit"
            size="icon-sm"
            aria-label={sendLabel}
            disabled={disabled || !value.trim()}
          >
            <ArrowUpIcon />
          </Button>
        )}
      </div>
      <span className="px-1 font-mono text-[11px] text-muted-foreground">
        {hint}
      </span>
    </form>
  )
}
