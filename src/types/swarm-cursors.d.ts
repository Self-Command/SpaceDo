interface SwarmCursorsEngine {
  cursors: unknown[]
  doneCount: number
  endTime: number
  retired: number
  speed: number
  startTime: number
  started: boolean
  tasks: unknown[]
}

interface SwarmCursorsApp {
  complete: boolean
  engine: SwarmCursorsEngine
  sfx?: {
    on: boolean
  }
  tour: boolean
  view: {
    root: ShadowRoot
  }
}

interface SwarmCursorsInternal {
  readonly app: SwarmCursorsApp | null
  stop(fade?: boolean): void
  start(): void
  toggle(): void
}

interface SwarmCursorsApi {
  isRunning(): boolean
  start(): void
  stop(fade?: boolean): void
  toggle(): void
}

interface Window {
  __swarmRebuild?: SwarmCursorsInternal
  SwarmCursors?: SwarmCursorsApi
}
