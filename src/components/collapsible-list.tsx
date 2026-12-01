import React from "react"
import { ChevronDownIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"

export function CollapsibleList<T>({
  items,
  max = 3,
  showMoreLabel = "Show more",
  showLessLabel = "Show less",
  keyExtractor,
  renderItem,
}: {
  items: T[]
  max?: number
  showMoreLabel?: string
  showLessLabel?: string
  keyExtractor?: (item: T) => string
  renderItem: (item: T) => React.ReactNode
}) {
  return (
    <Collapsible className="group/collapsible">
      <ul>
        {items.slice(0, max).map((item, index) => (
          <li
            key={
              typeof keyExtractor === "function" ? keyExtractor(item) : index
            }
            className="border-b border-line"
          >
            {renderItem(item)}
          </li>
        ))}
      </ul>

      <CollapsibleContent render={<ul />}>
        {items.slice(max).map((item, index) => (
          <li
            key={
              typeof keyExtractor === "function"
                ? keyExtractor(item)
                : max + index
            }
            className="border-b border-line"
          >
            {renderItem(item)}
          </li>
        ))}
      </CollapsibleContent>

      {items.length > max && (
        <div className="screen-line-top -mt-px flex items-center justify-center py-4">
          <CollapsibleTrigger
            render={
              <Button className="gap-2 pr-2.5 pl-3" variant="eink" size="sm">
                <span className="hidden group-data-closed/collapsible:block">
                  {showMoreLabel}
                </span>

                <span className="hidden group-data-open/collapsible:block">
                  {showLessLabel}
                </span>

                <ChevronDownIcon className="group-data-open/collapsible:rotate-180" />
              </Button>
            }
          />
        </div>
      )}
    </Collapsible>
  )
}
