// A 5x5 pixel "S" on a 256-unit square grid. Cells are 51.2 units because five
// equal columns keep the mark balanced at every size the site renders it.
const CELL_SIZE = 51.2

// A hair of overlap, so abutting cells never open a seam where the grid lands
// on fractional pixels. The viewport clips the extra sliver at the edges.
const OVERLAP = 0.5

const CELLS = [
  { x: 51.2, y: 0 },
  { x: 102.4, y: 0 },
  { x: 153.6, y: 0 },
  { x: 0, y: 51.2 },
  { x: 51.2, y: 102.4 },
  { x: 102.4, y: 102.4 },
  { x: 153.6, y: 102.4 },
  { x: 204.8, y: 153.6 },
  { x: 51.2, y: 204.8 },
  { x: 102.4, y: 204.8 },
  { x: 153.6, y: 204.8 },
] as const

const PAINTED_SIZE = CELL_SIZE + OVERLAP * 2

export function BrandMark(props: React.ComponentProps<"svg">) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 256 256"
      aria-hidden
      {...props}
    >
      {CELLS.map((cell) => (
        <rect
          key={`${cell.x}-${cell.y}`}
          fill="currentColor"
          x={cell.x - OVERLAP}
          y={cell.y - OVERLAP}
          width={PAINTED_SIZE}
          height={PAINTED_SIZE}
        />
      ))}
    </svg>
  )
}

export function getMarkSVG() {
  const cells = CELLS.map(
    (cell) =>
      `<rect x="${cell.x - OVERLAP}" y="${cell.y - OVERLAP}" width="${PAINTED_SIZE}" height="${PAINTED_SIZE}" fill="currentColor"/>`
  ).join("")

  return `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 256 256">${cells}</svg>`
}

/** The same 5x5 cells drawn as 1px outlines, for the drafting-sheet hero. */
export function BrandMarkOutline(props: React.ComponentProps<"svg">) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 256 256"
      aria-hidden
      {...props}
    >
      {CELLS.map((cell) => (
        <rect
          key={`${cell.x}-${cell.y}`}
          x={cell.x}
          y={cell.y}
          width={CELL_SIZE}
          height={CELL_SIZE}
          stroke="currentColor"
          strokeWidth={2}
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </svg>
  )
}
