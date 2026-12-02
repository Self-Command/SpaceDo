import fs from "node:fs/promises"
import path from "node:path"
import process from "node:process"
import puppeteer from "puppeteer"

const baseUrl = process.env.URL ?? "http://localhost:3000"
const shotDir = path.join(
  process.cwd(),
  ".superpowers/sdd/2026-12-01-i18n-implementation/swarm-shots"
)

const ROUTES = [
  "/",
  "/blocks",
  "/blocks/marketing",
  "/blocks/marketing/tech-stack-01",
  "/craft",
  "/blog",
  "/bookmarks",
  "/insights",
  "/testimonials",
  "/timeline",
  "/en",
  "/en/blocks",
  "/en/blocks/marketing",
  "/en/blocks/marketing/tech-stack-01",
  "/en/craft",
  "/en/blog",
  "/en/bookmarks",
  "/en/insights",
  "/en/testimonials",
  "/en/timeline",
]

const CHROME_PATHS = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
].filter(Boolean)

async function resolveChromePath() {
  for (const executablePath of CHROME_PATHS) {
    try {
      await fs.access(executablePath)
      return executablePath
    } catch {}
  }

  throw new Error("Set CHROME_PATH to a local Chrome executable")
}

async function waitForDock(page) {
  await page.waitForFunction(
    () => {
      const dock = document.querySelector("[data-swarm-dock]")
      return dock !== null && dock.getBoundingClientRect().width > 0
    },
    { timeout: 15_000 }
  )
}

async function assertDockOnTop(page, label) {
  const result = await page.evaluate(() => {
    const dock = document.querySelector("[data-swarm-dock]")
    if (!dock) return { contains: false, target: null }

    const rect = dock.getBoundingClientRect()
    const target = document.elementFromPoint(
      rect.left + rect.width / 2,
      rect.top + rect.height / 2
    )

    return {
      contains: Boolean(target && dock.contains(target)),
      target: target?.tagName ?? null,
    }
  })

  if (!result.contains) {
    throw new Error(
      `${label}: dock is covered (top element: ${result.target ?? "none"})`
    )
  }
}

async function waitForEngine(page) {
  await page.waitForFunction(
    () => Boolean(window.__swarmRebuild?.app?.engine?.started),
    { timeout: 15_000 }
  )
}

async function waitForIdleDock(page, expectedStartText) {
  await waitForDock(page)
  await page.waitForFunction(
    (label) => {
      const button = document.querySelector(
        "[data-swarm-dock] button[data-action=start]"
      )
      return button?.textContent?.includes(label)
    },
    { timeout: 15_000 },
    expectedStartText
  )
}

async function startFromDock(page) {
  await page.click("[data-swarm-dock] button[data-action=start]")
  await page.waitForFunction(() => window.SwarmCursors.isRunning(), {
    timeout: 15_000,
  })
  await waitForEngine(page)
  await page.waitForSelector("swarm-rebuild", { timeout: 15_000 })
}

async function exitWithEscape(page) {
  await page.keyboard.press("Escape")
  await page.waitForFunction(
    () =>
      !window.SwarmCursors.isRunning() &&
      document.querySelector("swarm-rebuild") === null,
    { timeout: 15_000 }
  )
  await waitForDock(page)
}

async function verifyRoute(browser, route) {
  const page = await browser.newPage()
  const errors = []

  page.on("pageerror", (error) => errors.push(error.message))
  page.on("console", (message) => {
    if (
      message.type() === "error" &&
      !message.text().includes("<rect> attribute width: A negative value")
    ) {
      errors.push(message.text())
    }
  })

  await page.setViewport({ width: 1440, height: 1000, deviceScaleFactor: 1 })

  const response = await page.goto(`${baseUrl}${route}`, {
    waitUntil: "networkidle0",
    timeout: 45_000,
  })

  if (!response?.ok()) {
    throw new Error(`${route} returned ${response?.status()}`)
  }

  await page.waitForFunction(() => typeof window.SwarmCursors === "object", {
    timeout: 15_000,
  })
  await waitForDock(page)
  await page.waitForFunction(
    () =>
      Array.from(
        document.querySelectorAll("[data-swarm-dock] button, body > button")
      ).every(
        (button) =>
          !button.textContent?.includes("重建此页") &&
          !button.textContent?.includes("Rebuild this page")
      ),
    { timeout: 5_000 }
  )

  const label = await page.$eval(
    "[data-swarm-dock] button[data-action=start]",
    (button) => button.textContent?.trim() ?? ""
  )
  const isEnglish = route === "/en" || route.startsWith("/en/")
  const expectedLabel = isEnglish ? "Start rebuild" : "启动重建"

  if (!label.includes(expectedLabel)) {
    throw new Error(
      `${route} label was "${label}", expected "${expectedLabel}"`
    )
  }

  if (route === "/" || route === "/en") {
    await page.screenshot({
      path: path.join(
        shotDir,
        `${route === "/" ? "zh" : "en"}-desktop-trigger.png`
      ),
    })
  }

  await startFromDock(page)
  await assertDockOnTop(page, route)
  await page.waitForFunction(
    () => {
      const dock = document.querySelector("[data-swarm-dock]")
      const shadow = document.querySelector("swarm-rebuild")?.shadowRoot
      const hud = shadow?.querySelector(".hud")
      return (
        dock !== null &&
        dock.getBoundingClientRect().width > 0 &&
        hud instanceof HTMLElement &&
        getComputedStyle(hud).display === "none"
      )
    },
    { timeout: 15_000 }
  )

  if (route === "/" || route === "/en") {
    await new Promise((resolve) => setTimeout(resolve, 5_000))
    await page.screenshot({
      path: path.join(shotDir, `${route === "/" ? "zh" : "en"}-running.png`),
    })
  }

  await exitWithEscape(page)

  if (errors.length > 0) {
    throw new Error(`${route} browser errors: ${errors.join(" | ")}`)
  }

  console.log(`PASS ${route} [${label}]`)
  await page.close()
}

async function verifyDockControls(browser) {
  const context = await browser.createBrowserContext()
  const page = await context.newPage()
  const errors = []

  page.on("pageerror", (error) => errors.push(error.message))

  try {
    await page.setViewport({ width: 1440, height: 1000, deviceScaleFactor: 1 })
    await page.goto(`${baseUrl}/`, {
      waitUntil: "networkidle0",
      timeout: 45_000,
    })
    await page.waitForSelector("[data-swarm-dock] button[data-action=start]")
    await startFromDock(page)
    await assertDockOnTop(page, "dock controls")

    await page.waitForFunction(
      () => {
        const dock = document.querySelector("[data-swarm-dock]")
        const app = window.__swarmRebuild?.app
        const progress = Number(
          dock
            ?.querySelector("[role=progressbar]")
            ?.getAttribute("aria-valuenow")
        )
        return (
          (app?.engine.cursors.length ?? 0) > 0 &&
          (app?.engine.doneCount ?? 0) > 0 &&
          (app?.engine.tasks.length ?? 0) > 0 &&
          progress > 0
        )
      },
      { timeout: 20_000 }
    )

    await page.click("[data-swarm-dock] button[data-action=tour]")
    await page.waitForFunction(
      () =>
        window.__swarmRebuild?.app?.tour === true &&
        document
          .querySelector("[data-swarm-dock] button[data-action=tour]")
          ?.getAttribute("aria-pressed") === "true",
      { timeout: 10_000 }
    )

    const speedBefore = await page.evaluate(
      () => window.__swarmRebuild?.app?.engine.speed
    )
    await page.click("[data-swarm-dock] button[data-action=speed]")
    await page.waitForFunction(
      (speed) => window.__swarmRebuild?.app?.engine.speed !== speed,
      { timeout: 10_000 },
      speedBefore
    )

    const soundBefore = await page.evaluate(
      () => window.__swarmRebuild?.app?.sfx?.on
    )
    await page.click("[data-swarm-dock] button[data-action=sound]")
    await page.waitForFunction(
      (sound) => window.__swarmRebuild?.app?.sfx?.on !== sound,
      { timeout: 10_000 },
      soundBefore
    )

    await page.click("[data-swarm-dock] button[data-action=exit]")
    await waitForIdleDock(page, "启动重建")

    if (errors.length > 0) {
      throw new Error(`dock controls browser errors: ${errors.join(" | ")}`)
    }

    console.log("PASS persistent dock controls")
  } finally {
    await context.close()
  }
}

async function verifyClientNavigation(browser) {
  for (const viewport of [
    { name: "desktop", width: 1440, height: 1000 },
    {
      name: "mobile",
      width: 390,
      height: 844,
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
    },
  ]) {
    const context = await browser.createBrowserContext()
    const page = await context.newPage()
    const errors = []
    page.on("pageerror", (error) => errors.push(error.message))
    const { name, ...viewportOptions } = viewport

    try {
      await page.setViewport(viewportOptions)
      await page.goto(`${baseUrl}/`, {
        waitUntil: "networkidle0",
        timeout: 45_000,
      })
      await waitForIdleDock(page, "启动重建")
      await startFromDock(page)
      await assertDockOnTop(page, `${name} client navigation start`)

      await page.evaluate(() => window.next.router.push("/blog"))
      await page.waitForFunction(() => location.pathname === "/blog", {
        timeout: 15_000,
      })
      await assertDockOnTop(page, `${name} client navigation /blog`)

      await page.evaluate(() => window.next.router.push("/console/login"))
      await page.waitForFunction(() => location.pathname === "/console/login", {
        timeout: 15_000,
      })
      await page.waitForFunction(
        () => document.querySelector("swarm-rebuild") === null,
        { timeout: 10_000 }
      )

      await page.evaluate(() => window.next.router.push("/"))
      await page.waitForFunction(() => location.pathname === "/", {
        timeout: 15_000,
      })
      await waitForIdleDock(page, "启动重建")
      await assertDockOnTop(page, `${name} client navigation returned`)

      if (errors.length > 0) {
        throw new Error(
          `${name} client navigation errors: ${errors.join(" | ")}`
        )
      }

      console.log(`PASS ${name} client navigation keeps the dock usable`)
    } finally {
      await context.close()
    }
  }
}

async function verifyQueryAndHotkey(browser) {
  const queryContext = await browser.createBrowserContext()
  const queryPage = await queryContext.newPage()
  try {
    await queryPage.goto(`${baseUrl}/?swarm`, {
      waitUntil: "networkidle0",
      timeout: 45_000,
    })
    await queryPage.waitForFunction(
      () => window.SwarmCursors?.isRunning() === true,
      { timeout: 15_000 }
    )
    await queryPage.waitForSelector("swarm-rebuild", { timeout: 15_000 })
    await waitForDock(queryPage)
    await exitWithEscape(queryPage)
    console.log("PASS ?swarm auto-start")
  } finally {
    await queryContext.close()
  }

  const hotkeyContext = await browser.createBrowserContext()
  const hotkeyPage = await hotkeyContext.newPage()
  try {
    await hotkeyPage.goto(`${baseUrl}/`, {
      waitUntil: "networkidle0",
      timeout: 45_000,
    })
    await waitForIdleDock(hotkeyPage, "启动重建")
    await hotkeyPage.keyboard.down("Alt")
    await hotkeyPage.keyboard.down("Shift")
    await hotkeyPage.keyboard.press("S")
    await hotkeyPage.keyboard.up("Shift")
    await hotkeyPage.keyboard.up("Alt")
    await hotkeyPage.waitForFunction(
      () => window.SwarmCursors?.isRunning() === true,
      { timeout: 15_000 }
    )
    await exitWithEscape(hotkeyPage)
    console.log("PASS hotkey start")
  } finally {
    await hotkeyContext.close()
  }
}

async function verifyQuoteCycle(browser) {
  for (const [route, label, pattern] of [
    ["/", "Chinese", /[\u3400-\u9fff]/],
    ["/en", "English", /^[\x00-\x7f\s.,'!?-]+$/],
  ]) {
    const context = await browser.createBrowserContext()
    const page = await context.newPage()
    const errors = []
    page.on("pageerror", (error) => errors.push(error.message))

    try {
      await page.goto(`${baseUrl}${route}`, {
        waitUntil: "networkidle0",
        timeout: 45_000,
      })
      await page.waitForSelector("[data-swarm-dock] p[aria-hidden]", {
        timeout: 15_000,
      })
      await new Promise((resolve) => setTimeout(resolve, 2_500))

      const first = await page.$eval(
        "[data-swarm-dock] p[aria-hidden]",
        (element) => element.textContent?.trim() ?? ""
      )

      if (!pattern.test(first)) {
        throw new Error(`${route} quote has wrong language: ${first}`)
      }

      await page.waitForFunction(
        (initial) => {
          const quote = document
            .querySelector("[data-swarm-dock] p[aria-hidden]")
            ?.textContent?.trim()
          return Boolean(quote && quote !== initial)
        },
        { timeout: 15_000 },
        first
      )

      if (errors.length > 0) {
        throw new Error(`${route} quote errors: ${errors.join(" | ")}`)
      }

      console.log(`PASS ${label} quote cycle`)
    } finally {
      await context.close()
    }
  }
}

async function verifyCompletion(browser) {
  const context = await browser.createBrowserContext()
  const page = await context.newPage()
  const errors = []
  page.on("pageerror", (error) => errors.push(error.message))

  try {
    await page.setViewport({ width: 1440, height: 1000, deviceScaleFactor: 1 })
    await page.goto(`${baseUrl}/`, {
      waitUntil: "networkidle0",
      timeout: 45_000,
    })
    await waitForIdleDock(page, "启动重建")
    await startFromDock(page)

    await page.click("[data-swarm-dock] button[data-action=tour]")
    await page.click("[data-swarm-dock] button[data-action=speed]")
    await page.click("[data-swarm-dock] button[data-action=speed]")

    await page.waitForFunction(
      () =>
        window.__swarmRebuild?.app?.complete === true &&
        document
          .querySelector("[data-swarm-dock]")
          ?.getAttribute("data-state") === "complete",
      { timeout: 90_000 }
    )

    await page.waitForSelector("[data-swarm-dock] button[data-action=replay]")
    await page.waitForSelector("[data-swarm-dock] button[data-action=live]")
    await page.screenshot({
      path: path.join(shotDir, "zh-complete.png"),
    })

    await page.click("[data-swarm-dock] button[data-action=replay]")
    await page.waitForFunction(
      () =>
        window.SwarmCursors.isRunning() &&
        window.__swarmRebuild?.app?.complete === false,
      { timeout: 20_000 }
    )

    await page.waitForFunction(
      () =>
        window.__swarmRebuild?.app?.complete === true &&
        document
          .querySelector("[data-swarm-dock]")
          ?.getAttribute("data-state") === "complete",
      { timeout: 90_000 }
    )
    await page.click("[data-swarm-dock] button[data-action=live]")
    await waitForIdleDock(page, "启动重建")

    if (errors.length > 0) {
      throw new Error(`completion browser errors: ${errors.join(" | ")}`)
    }

    console.log("PASS complete / replay / go live")
  } finally {
    await context.close()
  }
}

async function captureMobileTrigger(browser, route, name) {
  const context = await browser.createBrowserContext()
  const page = await context.newPage()

  try {
    await page.setViewport({ width: 440, height: 956, deviceScaleFactor: 1 })
    await page.goto(`${baseUrl}${route}`, {
      waitUntil: "networkidle0",
      timeout: 45_000,
    })
    await page.waitForFunction(() => typeof window.SwarmCursors === "object", {
      timeout: 15_000,
    })
    await waitForDock(page)
    const bounds = await page.$eval("[data-swarm-dock]", (dock) => {
      const rect = dock.getBoundingClientRect()
      return {
        bottom: rect.bottom,
        left: rect.left,
        right: rect.right,
        viewportHeight: window.innerHeight,
        viewportWidth: window.innerWidth,
      }
    })

    if (
      bounds.left < 0 ||
      bounds.right > bounds.viewportWidth ||
      bounds.bottom > bounds.viewportHeight - 70
    ) {
      throw new Error(
        `${name} dock overlaps mobile chrome: ${JSON.stringify(bounds)}`
      )
    }

    await page.screenshot({
      path: path.join(shotDir, `${name}-mobile-trigger.png`),
    })
  } finally {
    await context.close()
  }
}

async function main() {
  await fs.mkdir(shotDir, { recursive: true })
  const executablePath = await resolveChromePath()
  const browser = await puppeteer.launch({
    headless: true,
    executablePath,
    args: ["--autoplay-policy=no-user-gesture-required"],
  })

  try {
    for (const route of ROUTES) {
      await verifyRoute(browser, route)
    }

    await verifyDockControls(browser)
    await verifyClientNavigation(browser)
    await verifyQueryAndHotkey(browser)
    await verifyQuoteCycle(browser)
    await verifyCompletion(browser)
    await captureMobileTrigger(browser, "/", "zh")
    await captureMobileTrigger(browser, "/en", "en")
    console.log(`ALL ${ROUTES.length} ROUTES PASSED`)
  } finally {
    await browser.close()
  }
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
