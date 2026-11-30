import { BrandMark } from "@/components/brand-mark"

/**
 * Static stand-in for the interactive isometric artwork: a hatched panel with
 * the mark cut out of it, sized by the same ratio so the header keeps its height.
 */
export function BrandMarkIsometric() {
  return (
    <div
      className="flex aspect-556/354 w-full items-center justify-center diagonal-stripes"
      aria-hidden
    >
      <BrandMark className="w-1/3 text-background" />
    </div>
  )
}
