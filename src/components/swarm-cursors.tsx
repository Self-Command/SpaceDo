"use client"

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react"
import { usePathname } from "next/navigation"
import Script from "next/script"
import { stripLocalePrefix } from "@/i18n/path"
import {
  GaugeIcon,
  PlayIcon,
  RotateCcwIcon,
  ScanEyeIcon,
  SparklesIcon,
  Volume2Icon,
  VolumeXIcon,
  XIcon,
} from "lucide-react"
import { useLocale, useTranslations } from "next-intl"
import { createPortal } from "react-dom"

import styles from "./swarm-cursors.module.css"

type SwarmSnapshot = {
  agents: number
  complete: boolean
  done: number
  duration: number
  speed: number
  sound: boolean
  total: number
  tour: boolean
}

const INITIAL_SNAPSHOT: SwarmSnapshot = {
  agents: 0,
  complete: false,
  done: 0,
  duration: 0,
  speed: 1,
  sound: true,
  total: 0,
  tour: false,
}

const subscribeToPortal = () => () => {}
const getPortalNode = () => document.body
const getServerPortalNode = () => null

type Quote = {
  source?: string
  text: string
}

const ZH_QUOTES: Quote[] = [
  { text: "把复杂的事拆简单，然后认真做完。" },
  { text: "慢一点，也是在向前。" },
  { text: "所有未完成，都在等下一次动手。" },
  { text: "保持好奇，保持锋利。" },
  { text: "先做出来，再做得更好。" },
  { text: "真正的工作，发生在无人鼓掌的时候。" },
  { text: "秩序不是束缚，是自由的骨架。" },
  { text: "别急着解释，先把东西做出来。" },
  { text: "今天比昨天多一点确定。" },
  { text: "想法只有落地，才算数。" },
  { text: "长期主义，是一次次准时出现。" },
  { text: "把注意力留给正在发生的事。" },
]

const EN_QUOTES: Quote[] = [
  { text: "Make it work. Then make it clear." },
  { text: "Small steps still change the shape of the map." },
  { text: "Build first. Explain later." },
  { text: "Curiosity is a maintenance habit." },
  { text: "The work is the argument." },
  { text: "Clarity is a form of speed." },
  { text: "Stay close to the problem." },
  { text: "Good systems make good days possible." },
  { text: "Finish something real today." },
  { text: "Taste is trained by paying attention." },
  { text: "A clean edge is not a small detail." },
  { text: "Keep the signal. Remove the noise." },
]

function randomQuote(locale: string) {
  const quotes = locale === "en" ? EN_QUOTES : ZH_QUOTES
  return quotes[Math.floor(Math.random() * quotes.length)]
}

async function getQuote(locale: string, signal: AbortSignal) {
  const fallback = randomQuote(locale)

  if (locale === "en" || navigator.onLine === false) {
    return fallback
  }

  const controller = new AbortController()
  const timeout = window.setTimeout(() => controller.abort(), 2_500)
  const abort = () => controller.abort()
  signal.addEventListener("abort", abort, { once: true })

  try {
    const response = await fetch(
      "https://v1.hitokoto.cn/?c=d&c=i&c=k&encode=json&charset=utf-8",
      { signal: controller.signal }
    )

    if (!response.ok) return fallback

    const data = (await response.json()) as {
      from?: string
      from_who?: string
      hitokoto?: string
    }

    if (!data.hitokoto) return fallback

    return {
      text: data.hitokoto,
      source: data.from_who || data.from,
    }
  } catch {
    return fallback
  } finally {
    window.clearTimeout(timeout)
    signal.removeEventListener("abort", abort)
  }
}

function getOverlay() {
  return document.querySelector<HTMLElement>("swarm-rebuild")
}

function prepareOverlay() {
  const host = getOverlay()
  const root = host?.shadowRoot

  if (host) {
    host.style.setProperty("z-index", "2147483000", "important")
  }

  if (root && !root.querySelector("style[data-swarm-dock]")) {
    const style = document.createElement("style")
    style.dataset.swarmDock = ""
    style.textContent = ".hud{display:none!important}"
    root.appendChild(style)
  }

  return root
}

function getControl(action: string) {
  const root =
    window.__swarmRebuild?.app?.view.root ??
    prepareOverlay() ??
    getOverlay()?.shadowRoot

  return root?.querySelector<HTMLButtonElement>(`button[data-a="${action}"]`)
}

export function SwarmCursors() {
  const locale = useLocale()
  const pathname = usePathname()
  const t = useTranslations("common")
  const [isReady, setIsReady] = useState(false)
  const [isRunning, setIsRunning] = useState(false)
  const [isUnavailable, setIsUnavailable] = useState(false)
  const [snapshot, setSnapshot] = useState<SwarmSnapshot>(INITIAL_SNAPSHOT)
  const [quote, setQuote] = useState<Quote | null>(null)
  const [typedQuote, setTypedQuote] = useState("")
  const portalNode = useSyncExternalStore(
    subscribeToPortal,
    getPortalNode,
    getServerPortalNode
  )
  const snapshotRef = useRef(snapshot)
  const consolePathname = stripLocalePrefix(pathname).pathname
  const consolePath =
    consolePathname === "/console" || consolePathname.startsWith("/console/")

  const updateSnapshot = useCallback((next: SwarmSnapshot) => {
    const previous = snapshotRef.current
    if (
      previous.agents === next.agents &&
      previous.complete === next.complete &&
      previous.done === next.done &&
      previous.duration === next.duration &&
      previous.speed === next.speed &&
      previous.sound === next.sound &&
      previous.total === next.total &&
      previous.tour === next.tour
    ) {
      return
    }

    snapshotRef.current = next
    setSnapshot(next)
  }, [])

  const handleReady = useCallback(() => {
    setIsReady(true)
    setIsUnavailable(false)
    setIsRunning(window.SwarmCursors?.isRunning() ?? false)
  }, [])

  useEffect(() => {
    if (isReady) return

    // A layout remount can keep the script loaded without firing onReady again.
    // Polling the public API keeps the dock usable after client navigation.
    const timer = window.setInterval(() => {
      if (window.SwarmCursors) handleReady()
    }, 100)

    return () => window.clearInterval(timer)
  }, [handleReady, isReady])

  useEffect(() => {
    if (!consolePath) return

    // The console has no dock. Leaving the full-screen rebuild layer behind
    // would cover the console and block every control.
    window.SwarmCursors?.stop(false)
  }, [consolePath])

  useEffect(
    () => () => {
      window.SwarmCursors?.stop(false)
    },
    []
  )

  useEffect(() => {
    const handleStart = () => {
      setIsRunning(true)
      setIsUnavailable(false)
      updateSnapshot(INITIAL_SNAPSHOT)
      requestAnimationFrame(prepareOverlay)
    }
    const handleExit = () => {
      setIsRunning(false)
      updateSnapshot(INITIAL_SNAPSHOT)
    }

    window.addEventListener("swarm:start", handleStart)
    window.addEventListener("swarm:exit", handleExit)

    return () => {
      window.removeEventListener("swarm:start", handleStart)
      window.removeEventListener("swarm:exit", handleExit)
    }
  }, [updateSnapshot])

  useEffect(() => {
    if (isReady) return

    const timer = window.setTimeout(() => {
      if (!window.SwarmCursors) setIsUnavailable(true)
    }, 5_000)

    return () => window.clearTimeout(timer)
  }, [isReady])

  useEffect(() => {
    if (!isRunning) return

    let raf = 0
    let lastUpdate = 0

    const tick = (now: number) => {
      const api = window.SwarmCursors
      const app = window.__swarmRebuild?.app

      prepareOverlay()

      if (app && now - lastUpdate > 100) {
        lastUpdate = now
        const startedAt = app.engine.startTime
        const endedAt = app.engine.endTime
        const duration =
          app.complete && startedAt > 0 && endedAt >= startedAt
            ? (endedAt - startedAt) / 1000
            : 0

        updateSnapshot({
          agents: app.engine.cursors.length,
          complete: app.complete,
          done: app.engine.doneCount,
          duration,
          speed: app.engine.speed,
          sound: app.sfx?.on ?? true,
          total: app.engine.tasks.length,
          tour: app.tour,
        })
      }

      if (!api?.isRunning()) {
        setIsRunning(false)
        updateSnapshot(INITIAL_SNAPSHOT)
        return
      }

      raf = requestAnimationFrame(tick)
    }

    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [isRunning, updateSnapshot])

  useEffect(() => {
    if (!isReady || isRunning || isUnavailable || consolePath) return

    let cancelled = false
    let typeTimer = 0
    let cycleTimer = 0
    let controller: AbortController | null = null

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches

    const play = async () => {
      controller?.abort()
      controller = new AbortController()
      setQuote(null)
      setTypedQuote("")

      const next = await getQuote(locale, controller.signal)
      if (cancelled) return

      setQuote(next)

      if (reduceMotion) {
        setTypedQuote(next.text)
        cycleTimer = window.setTimeout(play, 4_500)
        return
      }

      const characters = Array.from(next.text)
      let index = 0

      const type = () => {
        if (cancelled) return

        index += 1
        setTypedQuote(characters.slice(0, index).join(""))

        if (index < characters.length) {
          typeTimer = window.setTimeout(type, 34)
          return
        }

        cycleTimer = window.setTimeout(play, 900)
      }

      typeTimer = window.setTimeout(type, 420)
    }

    void play()

    return () => {
      cancelled = true
      controller?.abort()
      window.clearTimeout(typeTimer)
      window.clearTimeout(cycleTimer)
    }
  }, [isReady, isRunning, isUnavailable, locale, consolePath])

  const start = () => {
    if (!isReady || isUnavailable) return
    window.SwarmCursors?.start()
  }

  const replay = () => {
    getControl("replay")?.click()
  }

  const live = () => {
    getControl("live")?.click()
  }

  const exit = () => {
    window.SwarmCursors?.stop(false)
  }

  const toggleTour = () => {
    getControl("tour")?.click()
  }

  const cycleSpeed = () => {
    getControl("speed")?.click()
  }

  const toggleSound = () => {
    getControl("sound")?.click()
  }

  const progress =
    snapshot.total > 0 ? (snapshot.done / snapshot.total) * 100 : 0
  const status = isUnavailable
    ? t("swarm.unavailable")
    : !isReady
      ? t("swarm.initializing")
      : isRunning
        ? snapshot.complete
          ? t("swarm.complete")
          : t("swarm.building")
        : t("swarm.ready")

  if (consolePath) return null

  return (
    <>
      <Script
        id="swarm-cursors"
        src="/swarm-cursors.js"
        strategy="afterInteractive"
        data-trigger="none"
        onReady={handleReady}
      />

      {portalNode &&
        createPortal(
          <div
            className={styles.dock}
            data-swarm-dock
            data-swarm-ignore
            data-state={
              isUnavailable
                ? "unavailable"
                : !isReady
                  ? "initializing"
                  : isRunning
                    ? snapshot.complete
                      ? "complete"
                      : "running"
                    : "idle"
            }
            role="toolbar"
            aria-label={t("swarm.region")}
          >
            <div className={styles.shell}>
              <span className={styles.aurora} aria-hidden />
              <span className={styles.sheen} aria-hidden />
              <span className={styles.rim} aria-hidden />

              <div className={styles.identity}>
                <span className={styles.orb} aria-hidden>
                  <SparklesIcon />
                </span>
                <span className={styles.brand}>{t("swarm.brand")}</span>
                <span className={styles.divider} aria-hidden />
                <span className={styles.statusDot} aria-hidden />
                <span className={styles.status} aria-live="polite">
                  {status}
                </span>
              </div>

              {!isRunning && isReady && !isUnavailable && quote && (
                <div className={styles.quoteArea}>
                  <p className={styles.quote} aria-hidden>
                    <span>{typedQuote}</span>
                    <span className={styles.quoteCursor} aria-hidden />
                  </p>
                  {quote.source && (
                    <span className={styles.quoteSource}>— {quote.source}</span>
                  )}
                  <span className={styles.srOnly} aria-live="polite">
                    {quote.text}
                  </span>
                </div>
              )}

              {isRunning && (
                <>
                  <div className={styles.metrics}>
                    <span className={styles.metric}>
                      <strong>{snapshot.agents}</strong>
                      <span>{t("swarm.agentUnit")}</span>
                    </span>
                    <span className={styles.divider} aria-hidden />
                    <span className={styles.metric}>
                      <strong>
                        {snapshot.done.toLocaleString()} /{" "}
                        {snapshot.total.toLocaleString()}
                      </strong>
                      <span>{t("swarm.layerUnit")}</span>
                    </span>
                    {snapshot.complete && snapshot.duration > 0 && (
                      <>
                        <span className={styles.divider} aria-hidden />
                        <span className={styles.metric}>
                          <strong>{snapshot.duration.toFixed(1)}</strong>
                          <span>{t("swarm.secondUnit")}</span>
                        </span>
                      </>
                    )}
                  </div>

                  <div className={styles.progressArea}>
                    <div
                      className={styles.progressTrack}
                      role="progressbar"
                      aria-label={t("swarm.progress")}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={Math.round(progress)}
                    >
                      <span
                        className={styles.progressBar}
                        style={{ width: `${progress}%` }}
                      />
                    </div>

                    {!snapshot.complete && snapshot.total > 0 && (
                      <span className={styles.hint}>
                        {t("swarm.scrollHint")}
                      </span>
                    )}
                  </div>
                </>
              )}

              <div className={styles.actions}>
                {!isReady || isUnavailable ? (
                  <button
                    className={styles.action}
                    type="button"
                    disabled
                    aria-label={status}
                    title={status}
                  >
                    <SparklesIcon aria-hidden />
                    <span>{status}</span>
                  </button>
                ) : !isRunning ? (
                  <>
                    <button
                      className={styles.primary}
                      type="button"
                      data-action="start"
                      aria-label={t("swarm.start")}
                      title={t("swarm.start")}
                      onClick={start}
                    >
                      <PlayIcon aria-hidden />
                      <span>{t("swarm.start")}</span>
                    </button>
                    <span className={styles.hotkey}>{t("swarm.hotkey")}</span>
                  </>
                ) : snapshot.complete ? (
                  <>
                    <button
                      className={styles.action}
                      type="button"
                      data-action="replay"
                      aria-label={t("swarm.replay")}
                      title={t("swarm.replay")}
                      onClick={replay}
                    >
                      <RotateCcwIcon aria-hidden />
                      <span>{t("swarm.replay")}</span>
                    </button>
                    <button
                      className={styles.primary}
                      type="button"
                      data-action="live"
                      aria-label={t("swarm.live")}
                      title={t("swarm.live")}
                      onClick={live}
                    >
                      <PlayIcon aria-hidden />
                      <span>{t("swarm.live")}</span>
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      className={styles.action}
                      data-active={snapshot.tour}
                      type="button"
                      data-action="tour"
                      aria-pressed={snapshot.tour}
                      aria-label={
                        snapshot.tour ? t("swarm.touring") : t("swarm.tour")
                      }
                      title={
                        snapshot.tour ? t("swarm.touring") : t("swarm.tour")
                      }
                      onClick={toggleTour}
                    >
                      <ScanEyeIcon aria-hidden />
                      <span>
                        {snapshot.tour ? t("swarm.touring") : t("swarm.tour")}
                      </span>
                    </button>
                    <button
                      className={styles.action}
                      type="button"
                      data-action="speed"
                      aria-label={t("swarm.speedLabel")}
                      title={t("swarm.speedLabel")}
                      onClick={cycleSpeed}
                    >
                      <GaugeIcon aria-hidden />
                      <span>{snapshot.speed}×</span>
                    </button>
                    <button
                      className={styles.action}
                      data-active={!snapshot.sound}
                      type="button"
                      data-action="sound"
                      aria-pressed={snapshot.sound}
                      aria-label={t("swarm.sound")}
                      title={
                        snapshot.sound
                          ? t("swarm.soundOff")
                          : t("swarm.soundOn")
                      }
                      onClick={toggleSound}
                    >
                      {snapshot.sound ? (
                        <Volume2Icon aria-hidden />
                      ) : (
                        <VolumeXIcon aria-hidden />
                      )}
                      <span className={styles.optional}>
                        {snapshot.sound
                          ? t("swarm.soundOn")
                          : t("swarm.soundOff")}
                      </span>
                    </button>
                    <button
                      className={styles.action}
                      type="button"
                      data-action="exit"
                      aria-label={t("swarm.exit")}
                      title={t("swarm.exit")}
                      onClick={exit}
                    >
                      <XIcon aria-hidden />
                      <span className={styles.optional}>{t("swarm.exit")}</span>
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>,
          portalNode
        )}
    </>
  )
}
