"use client"

import {
  forwardRef,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type FC,
  type PointerEvent as ReactPointerEvent,
} from "react"
import {
  ThreadListPrimitive,
  useAuiEvent,
  useAuiState,
} from "@assistant-ui/react"
import {
  BotIcon,
  ChevronDownIcon,
  GripHorizontalIcon,
  HistoryIcon,
  PlusIcon,
  SettingsIcon,
  XIcon,
} from "lucide-react"
import { useTranslations } from "next-intl"
import { createPortal } from "react-dom"

import { cn } from "@/lib/utils"
import { useMediaQuery } from "@/hooks/use-media-query"
import {
  ThreadListItems,
  ThreadListRoot,
  ThreadListSearch,
} from "@/components/assistant-ui/elements/thread-list.aui"
import { Thread } from "@/components/assistant-ui/elements/thread.aui"
import { TooltipIconButton } from "@/components/assistant-ui/elements/tooltip-icon-button"

import { useModalSize, type ModalView } from "../utils/modal-size"
import { useFloatingPosition } from "../utils/use-floating-position"

export type AssistantModalProps = {
  hideTrigger?: boolean
  onOpenChange?: (open: boolean) => void
  onOpenSettings?: () => void
  open?: boolean
}

export const AssistantModal: FC<AssistantModalProps> = ({
  hideTrigger = false,
  onOpenChange,
  onOpenSettings,
  open: controlledOpen,
}) => {
  const [mounted, setMounted] = useState(false)
  const [internalOpen, setInternalOpen] = useState(false)
  const open = controlledOpen ?? internalOpen
  const isMobile = useMediaQuery("(max-width: 639px)")
  const setOpen = useCallback(
    (next: boolean) => {
      if (controlledOpen === undefined) setInternalOpen(next)
      onOpenChange?.(next)
    },
    [controlledOpen, onOpenChange]
  )
  const [view, setView] = useState<ModalView>("thread")
  const contentRef = useRef<HTMLDivElement>(null)
  const positionInitializedRef = useRef(false)
  const { size, reset, handleProps } = useModalSize(contentRef)
  const panelPosition = useFloatingPosition("aui-modal-position", isMobile)
  const triggerPosition = useFloatingPosition(
    "aui-modal-trigger-position",
    isMobile
  )
  const thread = useMemo(() => <Thread />, [])

  useEffect(() => setMounted(true), [])

  useEffect(() => {
    if (!open) return

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false)
    }

    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [open, setOpen])

  useEffect(() => {
    if (!open || !isMobile) return

    const previous = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = previous
    }
  }, [isMobile, open])

  useEffect(() => {
    if (!open) {
      positionInitializedRef.current = false
      return
    }
    if (isMobile || positionInitializedRef.current) return

    const frame = window.requestAnimationFrame(() => {
      panelPosition.initialize(contentRef.current)
      positionInitializedRef.current = true
    })
    return () => window.cancelAnimationFrame(frame)
  }, [isMobile, open, panelPosition])

  useAuiEvent("thread.runStart", () => {
    setView("thread")
    setOpen(true)
  })

  return (
    <>
      {!hideTrigger && !(isMobile && open) && (
        <div
          className={cn(
            "fixed z-40 size-11",
            isMobile
              ? "right-4 bottom-[calc(1rem+env(safe-area-inset-bottom,0px))]"
              : "end-4 bottom-20"
          )}
          style={triggerPosition.style}
        >
          <AssistantModalButton
            open={open}
            {...triggerPosition.handleProps}
            onClickCapture={triggerPosition.onClickCapture}
            onClick={() => setOpen(!open)}
          />
        </div>
      )}

      {mounted &&
        open &&
        createPortal(
          <div
            ref={contentRef}
            role="dialog"
            aria-label="Editor AI"
            aria-modal={isMobile}
            style={
              isMobile
                ? undefined
                : {
                    ...size,
                    ...panelPosition.style,
                  }
            }
            className={cn(
              "aui-root aui-modal-content group/modal fixed z-50 flex flex-col overflow-clip overscroll-contain bg-popover text-base text-popover-foreground antialiased ring-1 ring-foreground/10 outline-none",
              "animate-in duration-200 fade-in-0 zoom-in-95 slide-in-from-bottom-2",
              isMobile
                ? "inset-0 h-[100dvh] w-full max-w-none rounded-none pt-[env(safe-area-inset-top,0px)] pb-[env(safe-area-inset-bottom,0px)] ring-0"
                : "right-4 bottom-20 h-125 max-h-[calc(100dvh-6rem)] w-100 max-w-[calc(100vw-2rem)] rounded-xl shadow-[0_16px_48px_-24px_rgb(0_0_0/0.25)] dark:shadow-[0_16px_48px_-24px_rgb(0_0_0/0.6)]",
              "[&_.aui-thread-root]:bg-inherit [&_.aui-thread-viewport-footer]:bg-popover [&_[data-slot=aui\_thread-viewport]]:[scrollbar-gutter:stable_both-edges]"
            )}
          >
            {!isMobile && (
              <AssistantModalResizeHandle
                {...handleProps}
                onDoubleClick={reset}
              />
            )}
            <AssistantModalHeader
              dragProps={isMobile ? undefined : panelPosition.handleProps}
              onClose={() => setOpen(false)}
              onDragReset={panelPosition.reset}
              onOpenSettings={onOpenSettings}
              onViewChange={setView}
              view={view}
            />
            <div className="aui-modal-body relative min-h-0 flex-1">
              <div
                ref={(node) => {
                  if (node) node.inert = view === "list"
                }}
                className="aui-modal-thread h-full"
              >
                {thread}
              </div>
              {view === "list" && (
                <AssistantModalThreadList onSelect={() => setView("thread")} />
              )}
            </div>
          </div>,
          document.body
        )}
    </>
  )
}

const AssistantModalHeader: FC<{
  dragProps?: {
    onPointerCancel: (event: ReactPointerEvent<HTMLElement>) => void
    onPointerDown: (event: ReactPointerEvent<HTMLElement>) => void
    onPointerMove: (event: ReactPointerEvent<HTMLElement>) => void
    onPointerUp: (event: ReactPointerEvent<HTMLElement>) => void
  }
  onClose: () => void
  onDragReset: () => void
  onOpenSettings?: () => void
  onViewChange: (view: ModalView) => void
  view: ModalView
}> = ({
  dragProps,
  onClose,
  onDragReset,
  onOpenSettings,
  onViewChange,
  view,
}) => {
  const t = useTranslations("admin")
  const title = useAuiState((s) => s.threadListItem.title)
  const hasThreads = useAuiState((s) => s.threads.threadIds.length > 0)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const shownViewRef = useRef(view)

  useEffect(() => {
    if (shownViewRef.current === view) return
    shownViewRef.current = view
    const heading = titleRef.current
    const active = document.activeElement
    if (
      active === document.body ||
      active === heading?.closest("[role='dialog']")
    ) {
      heading?.focus()
    }
  }, [view])

  return (
    <div className="aui-modal-header flex h-11 shrink-0 items-center gap-1 border-b border-foreground/10 ps-2 pe-1.5">
      {dragProps && (
        <button
          type="button"
          aria-label={t("editorAi.move")}
          className="flex size-7 shrink-0 cursor-grab touch-none items-center justify-center rounded-md text-muted-foreground/70 outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing"
          onDoubleClick={onDragReset}
          {...dragProps}
        >
          <GripHorizontalIcon className="size-4" />
        </button>
      )}
      <h2
        ref={titleRef}
        tabIndex={-1}
        className="aui-modal-title min-w-0 flex-1 truncate text-[13px] font-medium outline-none"
      >
        {view === "list"
          ? t("editorAi.threads")
          : title || t("editorAi.newChat")}
      </h2>
      <div className="flex shrink-0 items-center gap-0.5">
        {onOpenSettings && (
          <TooltipIconButton
            tooltip={t("editorAi.settings")}
            side="bottom"
            className="aui-modal-settings size-7 rounded-md p-0 text-muted-foreground hover:text-foreground"
            onClick={onOpenSettings}
          >
            <SettingsIcon className="size-3.5" />
          </TooltipIconButton>
        )}
        <TooltipIconButton
          tooltip={t("editorAi.threads")}
          side="bottom"
          aria-pressed={view === "list"}
          disabled={!hasThreads && view === "thread"}
          className="aui-modal-threads size-7 rounded-md p-0 text-muted-foreground hover:text-foreground aria-pressed:bg-muted aria-pressed:text-foreground"
          onClick={() => onViewChange(view === "list" ? "thread" : "list")}
        >
          <HistoryIcon className="size-3.5" />
        </TooltipIconButton>
        <ThreadListPrimitive.New
          render={
            <TooltipIconButton
              tooltip={t("editorAi.newChat")}
              side="bottom"
              className="aui-modal-new size-7 rounded-md p-0 text-muted-foreground hover:text-foreground"
              onClick={() => onViewChange("thread")}
            />
          }
        >
          <PlusIcon className="size-3.5" />
        </ThreadListPrimitive.New>
        <TooltipIconButton
          tooltip={t("editorAi.close")}
          side="bottom"
          className="aui-modal-close size-7 rounded-md p-0 text-muted-foreground hover:text-foreground"
          onClick={onClose}
        >
          <XIcon className="size-3.5" />
        </TooltipIconButton>
      </div>
    </div>
  )
}

const AssistantModalThreadList: FC<{ onSelect: () => void }> = ({
  onSelect,
}) => {
  const [search, setSearch] = useState("")
  const hasThreads = useAuiState((s) => s.threads.threadIds.length > 0)

  return (
    <ThreadListRoot
      className="aui-modal-thread-list absolute inset-0 overflow-y-auto bg-popover p-2"
      onClick={(event) => {
        const target = event.target as Element
        if (target.closest("[data-slot='aui_thread-list-item-trigger']")) {
          onSelect()
        }
      }}
    >
      {hasThreads && (
        <ThreadListSearch value={search} onValueChange={setSearch} />
      )}
      <ThreadListItems searchQuery={hasThreads ? search : ""} />
    </ThreadListRoot>
  )
}

const AssistantModalResizeHandle: FC<ComponentPropsWithoutRef<"button">> = (
  props
) => {
  const t = useTranslations("admin")

  return (
    <button
      type="button"
      aria-label={t("editorAi.resize")}
      className="aui-modal-resize-handle absolute right-0 bottom-0 z-10 size-6 cursor-se-resize touch-none rounded-ee-xl border-r-2 border-b-2 border-transparent transition-colors outline-none [clip-path:polygon(0_calc(100%_-_6px),100%_0,100%_100%,0_100%)] group-hover/modal:border-foreground/15 hover:border-foreground/40 focus-visible:border-ring motion-reduce:transition-none"
      {...props}
    />
  )
}

type AssistantModalButtonProps = Omit<
  ComponentPropsWithoutRef<typeof TooltipIconButton>,
  "tooltip"
> & {
  open: boolean
}

const AssistantModalButton = forwardRef<
  HTMLButtonElement,
  AssistantModalButtonProps
>(({ open, ...rest }, ref) => {
  const t = useTranslations("admin")
  const tooltip = open ? t("editorAi.close") : t("editorAi.open")

  return (
    <TooltipIconButton
      variant="ghost"
      tooltip={tooltip}
      side="left"
      aria-label={tooltip}
      {...rest}
      className="aui-modal-button size-full cursor-grab touch-none rounded-full border border-border/60 bg-background text-foreground transition-[border-color,scale] duration-150 ease-out hover:border-border hover:bg-background active:scale-96 active:cursor-grabbing motion-reduce:transition-none"
      ref={ref}
    >
      <BotIcon
        data-open={open ? "" : undefined}
        data-closed={open ? undefined : ""}
        className="aui-modal-button-closed-icon absolute size-5 transition-[scale,opacity,filter] duration-200 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none data-open:scale-25 data-open:opacity-0 data-open:blur-[4px] data-closed:scale-100 data-closed:opacity-100 data-closed:blur-[0px]"
      />

      <ChevronDownIcon
        data-open={open ? "" : undefined}
        data-closed={open ? undefined : ""}
        className="aui-modal-button-open-icon absolute size-5 transition-[scale,opacity,filter] duration-200 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none data-open:scale-100 data-open:opacity-100 data-open:blur-[0px] data-closed:scale-25 data-closed:opacity-0 data-closed:blur-[4px]"
      />
      <span className="aui-sr-only sr-only">{tooltip}</span>
    </TooltipIconButton>
  )
})

AssistantModalButton.displayName = "AssistantModalButton"
