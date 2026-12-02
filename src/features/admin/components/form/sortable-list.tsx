"use client"

import { GripVerticalIcon } from "lucide-react"
import { Reorder, useDragControls } from "motion/react"

import { cn } from "@/lib/utils"

type SortableListProps<T> = {
  items: T[]
  getId: (item: T) => string
  onReorder: (items: T[]) => void
  onCommit?: () => void
  renderItem: (item: T, index: number) => React.ReactNode
  className?: string
  itemClassName?: string
  dragLabel: string
}

export function SortableList<T>({
  items,
  getId,
  onReorder,
  onCommit,
  renderItem,
  className,
  itemClassName,
  dragLabel,
}: SortableListProps<T>) {
  return (
    <Reorder.Group
      as="ul"
      axis="y"
      values={items}
      onReorder={onReorder}
      className={cn(
        "flex flex-col overflow-hidden rounded-xl border border-line",
        className
      )}
    >
      {items.map((item, index) => (
        <SortableRow
          key={getId(item)}
          item={item}
          onCommit={onCommit}
          className={itemClassName}
          dragLabel={dragLabel}
        >
          {renderItem(item, index)}
        </SortableRow>
      ))}
    </Reorder.Group>
  )
}

function SortableRow<T>({
  item,
  onCommit,
  className,
  dragLabel,
  children,
}: {
  item: T
  onCommit?: () => void
  className?: string
  dragLabel: string
  children: React.ReactNode
}) {
  const controls = useDragControls()

  return (
    <Reorder.Item
      as="li"
      value={item}
      dragListener={false}
      dragControls={controls}
      onDragEnd={onCommit}
      className={cn(
        "relative flex items-center gap-1 border-b border-line bg-background last:border-b-0",
        className
      )}
      whileDrag={{
        zIndex: 10,
        boxShadow: "0 8px 24px -8px rgb(0 0 0 / 0.25)",
      }}
    >
      <button
        type="button"
        aria-label={dragLabel}
        className="flex cursor-grab touch-none items-center self-stretch pl-2 text-muted-foreground/60 hover:text-foreground active:cursor-grabbing"
        onPointerDown={(event) => controls.start(event)}
      >
        <GripVerticalIcon className="size-4" />
      </button>
      <div className="min-w-0 flex-1">{children}</div>
    </Reorder.Item>
  )
}
