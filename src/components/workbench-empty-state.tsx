import type { Route } from "next"
import { Link } from "@/i18n/navigation"
import {
  ArrowUpRightIcon,
  FilmIcon,
  ImageIcon,
  PenToolIcon,
  type LucideIcon,
} from "lucide-react"
import { getLocale, getTranslations } from "next-intl/server"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

type WorkbenchSlotKind = "image" | "video" | "process"

type WorkbenchSlot = {
  title: string
  description: string
  kind: WorkbenchSlotKind
}

type WorkbenchAction = {
  label: string
  href: string
  external?: boolean
}

type WorkbenchEmptyStateProps = {
  section: string
  index: string
  title: string
  description: string
  note: string
  slots: WorkbenchSlot[]
  primaryAction: WorkbenchAction
  secondaryAction?: WorkbenchAction
  className?: string
}

const SLOT_ICONS: Record<WorkbenchSlotKind, LucideIcon> = {
  image: ImageIcon,
  video: FilmIcon,
  process: PenToolIcon,
}

export async function WorkbenchEmptyState({
  section,
  index,
  title,
  description,
  note,
  slots,
  primaryAction,
  secondaryAction,
  className,
}: WorkbenchEmptyStateProps) {
  const locale = await getLocale()
  const t = await getTranslations({ locale, namespace: "craft" })

  return (
    <section
      data-slot="workbench-empty-state"
      className={cn(
        "screen-line-top screen-line-bottom border-x border-x-line",
        className
      )}
    >
      <div className="grid border-b border-line sm:grid-cols-[1fr_auto]">
        <div className="flex items-center gap-3 px-4 py-3">
          <span
            className="size-1.5 shrink-0 bg-foreground motion-safe:animate-pulse"
            aria-hidden
          />
          <span className="font-mono text-[0.625rem]/none font-medium tracking-[0.18em] text-muted-foreground uppercase">
            {t("workbench.label", { section, index })}
          </span>
        </div>

        <div className="grid grid-cols-2 divide-x divide-line border-t border-line sm:border-t-0 sm:border-l">
          <StatusField
            label={t("workbench.status")}
            value={t("workbench.inProgress")}
          />
          <StatusField label={t("workbench.figures")} value="00" />
        </div>
      </div>

      <div className="relative isolate min-h-72 overflow-hidden dot-grid px-4 py-12 sm:min-h-80 sm:px-8 sm:py-16">
        <span
          className="pointer-events-none absolute top-1/2 right-2 -z-1 -translate-y-1/2 font-heading text-[10rem]/none font-medium tracking-[-0.08em] text-transparent opacity-70 select-none [-webkit-text-stroke:1px_var(--line)] sm:right-8 sm:text-[15rem]/none"
          aria-hidden
        >
          {index}
        </span>

        <CornerMark className="top-3 left-3" />
        <CornerMark className="right-3 bottom-3" />

        <div className="relative max-w-lg">
          <p className="font-mono text-[0.625rem]/4 font-medium tracking-[0.16em] text-muted-foreground uppercase">
            {t("workbench.drawingNo", { index })}
          </p>
          <h2 className="mt-5 font-heading text-3xl/none font-medium tracking-tight text-balance sm:text-4xl/none">
            {title}
          </h2>
          <p className="mt-4 max-w-md text-sm/6 text-pretty text-muted-foreground">
            {description}
          </p>

          <div className="mt-7 flex items-center gap-2 font-mono text-[0.625rem]/4 font-medium tracking-[0.14em] text-muted-foreground uppercase">
            <span className="h-px w-8 bg-line" aria-hidden />
            <span>{t("workbench.sheetReserved")}</span>
          </div>
        </div>
      </div>

      <div className="screen-line-top grid divide-y divide-line sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {slots.map((slot, slotIndex) => (
          <WorkbenchSlot
            key={slot.title}
            slot={slot}
            index={(slotIndex + 1).toString().padStart(2, "0")}
            frameLabel={t("workbench.frame", { index: slotIndex + 1 })}
            reservedLabel={t("workbench.reserved")}
          />
        ))}
      </div>

      <div className="screen-line-top flex flex-col gap-4 border-t border-line p-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-md text-xs/5 text-pretty text-muted-foreground">
          {note}
        </p>

        <div className="flex shrink-0 flex-wrap gap-2">
          <Button
            className="gap-2 pr-2.5 pl-3"
            variant="eink"
            size="sm"
            nativeButton={false}
            render={
              primaryAction.external ? (
                <a href={primaryAction.href} target="_blank" rel="noopener" />
              ) : (
                <Link href={primaryAction.href as Route} />
              )
            }
          >
            {primaryAction.label}
            <ArrowUpRightIcon className="size-3.5" />
          </Button>

          {secondaryAction && (
            <Button
              className="gap-2"
              variant="ghost"
              size="sm"
              nativeButton={false}
              render={
                secondaryAction.external ? (
                  <a
                    href={secondaryAction.href}
                    target="_blank"
                    rel="noopener"
                  />
                ) : (
                  <Link href={secondaryAction.href as Route} />
                )
              }
            >
              {secondaryAction.label}
            </Button>
          )}
        </div>
      </div>
    </section>
  )
}

function StatusField({ label, value }: { label: string; value: string }) {
  return (
    <div className="px-3 py-2.5 sm:min-w-24">
      <p className="font-mono text-[0.5625rem]/none font-medium tracking-[0.14em] text-muted-foreground uppercase">
        {label}
      </p>
      <p className="mt-1.5 font-mono text-[0.625rem]/none font-medium tracking-wide uppercase">
        {value}
      </p>
    </div>
  )
}

function WorkbenchSlot({
  slot,
  index,
  frameLabel,
  reservedLabel,
}: {
  slot: WorkbenchSlot
  index: string
  frameLabel: string
  reservedLabel: string
}) {
  const Icon = SLOT_ICONS[slot.kind]

  return (
    <div className="group bg-background p-3">
      <div
        className="relative aspect-16/10 overflow-hidden border border-line bg-background dot-grid"
        aria-hidden
      >
        <span className="absolute top-2 left-2 font-mono text-[0.5625rem]/none font-medium tracking-[0.14em] text-muted-foreground uppercase">
          {frameLabel}
        </span>
        <span className="absolute top-2 right-2 font-mono text-[0.5625rem]/none font-medium tracking-[0.14em] text-muted-foreground uppercase">
          {reservedLabel}
        </span>

        <span className="absolute inset-6 border border-dashed border-line/80 sm:inset-7" />
        <span className="absolute top-1/2 left-1/2 flex size-11 -translate-1/2 items-center justify-center bg-background text-muted-foreground shadow-sm inset-ring-1 inset-ring-line transition-colors duration-300 group-hover:text-foreground">
          <Icon className="size-4" strokeWidth={1.5} />
        </span>

        <span className="absolute bottom-2 left-2 h-2 w-px bg-line" />
        <span className="absolute bottom-2 left-2 h-px w-2 bg-line" />
        <span className="absolute right-2 bottom-2 h-2 w-px bg-line" />
        <span className="absolute right-2 bottom-2 h-px w-2 bg-line" />
      </div>

      <div className="mt-3 flex gap-3">
        <span className="font-mono text-[0.625rem]/5 font-medium text-muted-foreground tabular-nums">
          {index}
        </span>
        <div>
          <h3 className="text-sm/none font-medium">{slot.title}</h3>
          <p className="mt-1.5 text-xs/5 text-pretty text-muted-foreground">
            {slot.description}
          </p>
        </div>
      </div>
    </div>
  )
}

function CornerMark({ className }: { className?: string }) {
  return (
    <span
      className={cn("pointer-events-none absolute size-3 text-line", className)}
      aria-hidden
    >
      <span className="absolute top-1/2 left-0 h-px w-full bg-current" />
      <span className="absolute top-0 left-1/2 h-full w-px bg-current" />
    </span>
  )
}
