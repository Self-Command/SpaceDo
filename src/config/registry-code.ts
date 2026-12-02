export const CUSTOM_REGISTRY_CODE_TEMPLATE = `function CustomPreview() {
  const [count, setCount] = useState(0)

  return (
    <div className="flex min-h-[320px] items-center justify-center bg-neutral-950 p-8 text-white">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-white/5 p-8 text-center shadow-2xl backdrop-blur">
        <p className="text-xs font-medium uppercase tracking-[0.24em] text-white/50">
          Custom component
        </p>
        <h2 className="mt-4 text-3xl font-semibold tracking-tight">
          Hello from the registry
        </h2>
        <p className="mt-3 text-sm leading-6 text-white/60">
          Edit this TSX component and the sandbox preview updates automatically.
        </p>
        <button
          type="button"
          className="mt-6 rounded-full bg-white px-5 py-2.5 text-sm font-medium text-black transition-transform hover:scale-105"
          onClick={() => setCount((value) => value + 1)}
        >
          Clicked {count} times
        </button>
      </div>
    </div>
  )
}`

export const CUSTOM_REGISTRY_CODE_MAX_LENGTH = 200_000
