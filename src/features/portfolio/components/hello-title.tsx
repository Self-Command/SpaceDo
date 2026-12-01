"use client"

import { useSyncExternalStore } from "react"
import { useTranslations } from "next-intl"

import { InlineScript } from "@/components/inline-script"
import { PanelTitle } from "@/features/portfolio/components/panel"

const ID = "hello"

type GreetingLabels = {
  hello: string
  morning: string
  afternoon: string
  evening: string
}

export function HelloTitle() {
  const t = useTranslations("home")
  const labels: GreetingLabels = {
    hello: t("greeting.hello"),
    morning: t("greeting.morning"),
    afternoon: t("greeting.afternoon"),
    evening: t("greeting.evening"),
  }

  // Server renders the locale greeting; the client snapshot resolves the viewer's local
  // greeting, which also covers client-side navigation (no inline script).
  const greeting = useSyncExternalStore(
    () => () => {},
    () => getGreeting(labels),
    () => labels.hello
  )

  return (
    <>
      <PanelTitle
        as="div"
        id={`${ID}-greeting`}
        aria-hidden
        suppressHydrationWarning
      >
        {greeting}
      </PanelTitle>

      <InlineScript html={getInlineScript(`${ID}-greeting`, labels)} />
    </>
  )
}

// Self-contained (globals only) so it can be serialized via `.toString()` into
// the pre-hydration script as well as used as the client snapshot.
function getGreeting(labels: GreetingLabels) {
  const hour = new Date().getHours()
  if (hour >= 0 && hour < 12) return labels.morning
  if (hour >= 12 && hour < 17) return labels.afternoon
  return labels.evening
}

function runGreetingScript(
  elementId: string,
  labels: GreetingLabels,
  compute: typeof getGreeting
) {
  try {
    const el = document.getElementById(elementId)
    if (el) el.textContent = compute(labels)
  } catch {}
}

// Blocking inline script that paints the greeting before hydration on the
// initial document load (Next.js "prevent flash before hydration").
function getInlineScript(elementId: string, labels: GreetingLabels) {
  return `(${runGreetingScript.toString()})(${JSON.stringify(elementId)},${JSON.stringify(labels)},${getGreeting.toString()})`
}
