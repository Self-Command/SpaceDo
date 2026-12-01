import { BrandMarkIsometric } from "@/features/portfolio/components/brand-mark-isometric"

export default function Page() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-200 p-4 sm:p-8">
      <div className="flex w-full max-w-5xl flex-col overflow-hidden rounded-3xl border-[6px] border-zinc-300 bg-white shadow-2xl">
        <div className="flex h-14 items-center gap-2 border-b border-zinc-200 bg-zinc-100 px-5">
          <span className="size-2.5 rounded-full bg-zinc-300" />
          <span className="size-2.5 rounded-full bg-zinc-300" />
          <span className="size-2.5 rounded-full bg-zinc-300" />
          <div className="ml-4 flex h-8 flex-1 items-center rounded-full border border-zinc-200 bg-white px-4 font-mono text-xs text-zinc-500">
            dev.spacedo.org
          </div>
        </div>
        <div className="flex min-h-128 flex-col justify-center bg-zinc-950 p-8 text-zinc-50 sm:p-16">
          <BrandMarkIsometric />
        </div>
      </div>
    </div>
  )
}
