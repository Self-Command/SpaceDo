"use client"

import { useState } from "react"
import { XIcon } from "lucide-react"
import { useTranslations } from "next-intl"

import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"

export function TagInput({
  id,
  value,
  onChange,
  placeholder,
}: {
  id?: string
  value: string[]
  onChange: (value: string[]) => void
  placeholder?: string
}) {
  const t = useTranslations("admin")
  const [draft, setDraft] = useState("")

  const add = () => {
    const next = draft.trim()
    if (!next || value.includes(next)) return
    onChange([...value, next])
    setDraft("")
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-1.5">
        {value.map((item) => (
          <Badge key={item} variant="secondary" className="gap-1">
            {item}
            <button
              type="button"
              onClick={() => onChange(value.filter((value) => value !== item))}
              aria-label={t("common.removeItem", { item })}
            >
              <XIcon className="size-3" />
            </button>
          </Badge>
        ))}
      </div>
      <Input
        id={id}
        value={draft}
        placeholder={placeholder ?? t("common.addThenEnter")}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === ",") {
            event.preventDefault()
            add()
          }
        }}
        onBlur={add}
      />
    </div>
  )
}
