"use client"

import { PrinterIcon } from "lucide-react"

import { Button } from "@/components/ui/button"

export function ResumePrintButton({ label }: { label: string }) {
  return (
    <Button className="gap-2" variant="outline" onClick={() => window.print()}>
      <PrinterIcon data-icon="inline-start" />
      {label}
    </Button>
  )
}
