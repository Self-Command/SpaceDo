"use client"

import { Link, usePathname } from "@/i18n/navigation"

import type { NavItem } from "@/types/nav"

export function BlocksNav({ items }: { items: NavItem[] }) {
  const pathname = usePathname()

  return (
    <div className="no-scrollbar scroll-fade-x overflow-x-auto">
      <nav className="flex w-max items-center pr-2 whitespace-nowrap">
        {items.map(({ href, title }) => (
          <Link
            key={href}
            href={href}
            aria-current={href === pathname ? "page" : undefined}
            className="border-r border-line p-4 font-mono text-[.8125rem]/4 font-medium tracking-wide text-muted-foreground uppercase transition-[color,background-color] ease-out hover:bg-accent-muted aria-[current=page]:bg-accent-muted aria-[current=page]:text-foreground"
          >
            {title}
          </Link>
        ))}
      </nav>
    </div>
  )
}
