import { createHmac, randomUUID } from "node:crypto"
import postgres from "postgres"
import puppeteer from "puppeteer"

const baseUrl = process.env.SMOKE_BASE_URL ?? "http://localhost:3301"
const databaseUrl = process.env.DATABASE_URL?.trim()
const authSecret = process.env.BETTER_AUTH_SECRET?.trim()

if (!databaseUrl || !authSecret) {
  throw new Error("DATABASE_URL and BETTER_AUTH_SECRET are required")
}

const sql = postgres(databaseUrl, { max: 1 })
const token = randomUUID()
const signature = createHmac("sha256", authSecret).update(token).digest("base64")
const cookie = `better-auth.session_token=${token}.${signature}`
const smokeUserId = `smoke-user-${randomUUID()}`
const smokeEmail = `smoke-${randomUUID()}@example.com`
const smokeToken = token

const adminRoutes = [
  "/console",
  "/console/profile",
  "/console/social-links",
  "/console/experience",
  "/console/experience/new",
  "/console/education",
  "/console/projects",
  "/console/projects/new",
  "/console/tech-stack",
  "/console/bookmarks",
  "/console/blog",
  "/console/blog/new",
  "/console/media",
  "/console/page-text",
  "/console/settings",
  "/console/marketing",
  "/console/resume",
  "/console/analytics",
  "/console/chat",
  "/console/site-config",
  "/console/ai-provider",
  "/en/console",
  "/en/console/profile",
  "/en/console/blog",
  "/en/console/media",
] as const

const editorRoutes = [
  "/console/blog/new",
  "/console/profile",
  "/console/experience/new",
  "/console/education",
  "/console/projects/new",
] as const

async function checkedFetch(path: string, init?: RequestInit) {
  return fetch(`${baseUrl}${path}`, {
    redirect: "manual",
    ...init,
    headers: {
      cookie,
      ...(init?.headers ?? {}),
    },
  })
}

async function main() {
  const unauth = await fetch(`${baseUrl}/admin`, { redirect: "manual" })
  const unauthEn = await fetch(`${baseUrl}/en/console`, { redirect: "manual" })
  if (
    unauth.status !== 307 ||
    !unauth.headers.get("location")?.includes("/console/login")
  ) {
    throw new Error("Unauthenticated /admin did not redirect to login")
  }
  if (
    unauthEn.status !== 307 ||
    !unauthEn.headers.get("location")?.includes("/en/console/login")
  ) {
    throw new Error("Unauthenticated /en/console did not redirect to login")
  }

  const loginZh = await fetch(`${baseUrl}/admin/login`)
  const loginEn = await fetch(`${baseUrl}/en/console/login`)
  if (!loginZh.ok || !loginEn.ok) {
    throw new Error("Localized login pages did not return 200")
  }

  await sql`
    insert into "user" (id, name, email, email_verified, created_at, updated_at)
    values (
      ${smokeUserId}, 'Smoke Admin', ${smokeEmail}, true, now(), now()
    )
  `
  await sql`
    insert into session (
      id, expires_at, token, created_at, updated_at, user_id
    ) values (
      ${randomUUID()}, now() + interval '10 minutes', ${smokeToken},
      now(), now(), ${smokeUserId}
    )
  `

  for (const path of adminRoutes) {
    const response = await checkedFetch(path)
    if (!response.ok) {
      throw new Error(`${path} returned ${response.status}`)
    }
    const html = await response.text()
    if (html.includes("data-swarm-dock")) {
      throw new Error(`${path} rendered Swarm Dock`)
    }
    if (!/noindex/i.test(html)) {
      throw new Error(`${path} did not include an admin noindex signal`)
    }
  }

  const zh = await (await checkedFetch("/console")).text()
  const en = await (await checkedFetch("/en/console")).text()
  if (!zh.includes("概览") || !en.includes("Overview")) {
    throw new Error("Admin locale copy did not switch between zh and en")
  }

  const unauthorizedMedia = await fetch(`${baseUrl}/api/console/media`, {
    method: "POST",
  })
  if (unauthorizedMedia.status !== 401) {
    throw new Error("Unauthenticated media upload was not rejected")
  }

  const browser = await puppeteer.launch({
    headless: true,
    executablePath:
      process.env.CHROME_PATH ??
      "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  })
  try {
    const page = await browser.newPage()
    const browserErrors: string[] = []
    page.on("console", (message) => {
      if (message.type() === "error") browserErrors.push(message.text())
    })
    page.on("pageerror", (error) => browserErrors.push(error.message))
    await page.setCookie({
      name: "better-auth.session_token",
      value: `${token}.${signature}`,
      domain: new URL(baseUrl).hostname,
      path: "/",
      httpOnly: true,
      secure: false,
    })

    for (const path of editorRoutes) {
      const response = await page.goto(`${baseUrl}${path}`, {
        waitUntil: "networkidle0",
        timeout: 60_000,
      })
      if (!response?.ok()) {
        throw new Error(`${path} editor route returned ${response?.status()}`)
      }
      if (path === "/console/education") {
        await page.waitForFunction(
          () =>
            [...document.querySelectorAll("button")].some((candidate) =>
              candidate.textContent?.includes("新增教育经历")
            ),
          { timeout: 20_000 }
        )
        const addButton = await page.evaluateHandle(() =>
          [...document.querySelectorAll("button")].find((candidate) =>
            candidate.textContent?.includes("新增教育经历")
          )
        )
        const element = addButton.asElement()
        if (!element) {
          throw new Error("/console/education did not expose the add editor action")
        }
        await element.click()
      }
      try {
        await page.waitForSelector('[contenteditable="true"]', {
          timeout: 30_000,
        })
      } catch {
        const debug = await page.evaluate(() => ({
          body: document.body.innerText.slice(0, 1000),
          editables: [
            ...document.querySelectorAll(
              '[contenteditable], [data-slate-editor]'
            ),
          ].map((node) => ({
            attributes: [...node.attributes].map(
              (attribute) => `${attribute.name}=${attribute.value}`
            ),
            tag: node.tagName,
          })),
        }))
        console.error(
          JSON.stringify({ browserErrors, debug, path }, null, 2)
        )
        throw new Error(`${path} did not render a contenteditable editor`)
      }
    }

    const [profile] = await sql<{ displayName: string }[]>`
      select display_name as "displayName" from profile where id = 1
    `
    const originalDisplayName = profile.displayName
    const smokeDisplayName = `Smoke ${Date.now()}`

    await page.goto(`${baseUrl}/admin/profile`, { waitUntil: "networkidle0" })
    await page.waitForSelector("#displayName")
    await page.click("#displayName", { clickCount: 3 })
    await page.keyboard.type(smokeDisplayName)
    await page.click('button[type="submit"]')
    await page.waitForFunction(
      () => document.body.innerText.includes("个人资料已保存"),
      { timeout: 20_000 }
    )

    const [savedProfile] = await sql<{ displayName: string }[]>`
      select display_name as "displayName" from profile where id = 1
    `
    if (savedProfile.displayName !== smokeDisplayName) {
      throw new Error("Profile form did not persist the display name")
    }

    await page.goto(`${baseUrl}/admin/blog/new`, { waitUntil: "networkidle0" })
    await page.waitForSelector("#title")
    await page.type("#title", `Smoke post ${Date.now()}`)
    const editorSelector = '[data-slate-editor][contenteditable="true"]'
    await page.waitForSelector(editorSelector)
    await page.click(editorSelector)
    await page.keyboard.type("# Smoke heading")
    const markdownAutoformat = await page.$eval(
      editorSelector,
      (editor) => Boolean(editor.querySelector("h1"))
    )
    if (!markdownAutoformat) {
      throw new Error("Plate Markdown heading autoformat did not run")
    }
    await page.keyboard.press("Enter")
    await page.keyboard.type("/")
    await new Promise((resolve) => setTimeout(resolve, 800))
    const slashMenuVisible = await page.evaluate(() => {
      const nodes = [
        ...document.querySelectorAll(
          '[role="listbox"], [role="option"], [data-slate-editor] [data-state="open"]'
        ),
      ]
      return nodes.some((node) => {
        const rect = node.getBoundingClientRect()
        const style = getComputedStyle(node)
        return (
          rect.width > 0 &&
          rect.height > 0 &&
          style.display !== "none" &&
          style.visibility !== "hidden"
        )
      })
    })
    if (!slashMenuVisible) {
      throw new Error("Plate slash command menu did not open")
    }
    await page.keyboard.press("Escape")
    await page.keyboard.type("Smoke body")
    await page.click('button[type="submit"]')
    await page.waitForFunction(
      () =>
        location.pathname.includes("/console/blog/") &&
        !location.pathname.endsWith("/new"),
      { timeout: 20_000 }
    )

    const postId = new URL(page.url()).pathname.split("/").pop()
    const [post] = await sql<{ id: string; title: string }[]>`
      select p.id, t.title
      from post p
      join post_translation t on t.post_id = p.id
      where p.id = ${postId}
      limit 1
    `
    if (!post) {
      throw new Error("Blog editor did not create a post")
    }

    await page.waitForSelector('[data-slot="switch"]', { timeout: 20_000 })
    const switches = await page.$$('[data-slot="switch"]')
    if (switches.length === 0) {
      throw new Error("Blog editor did not render a publish switch")
    }
    await switches[0].click()
    await page.click('button[type="submit"]')
    await page.waitForFunction(
      () => document.body.innerText.includes("文章已保存"),
      { timeout: 20_000 }
    )

    const [publishedPost] = await sql<{ slug: string; status: string }[]>`
      select t.slug, t.status
      from post_translation t
      where t.post_id = ${postId}
      limit 1
    `
    if (publishedPost.status !== "published") {
      throw new Error("Blog publish switch did not persist")
    }
    const publicPost = await fetch(`${baseUrl}/blog/${publishedPost.slug}`)
    if (!publicPost.ok) {
      throw new Error("Published post was not visible publicly")
    }

    const png = Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Y9aAAAAAElFTkSuQmCC",
      "base64"
    )
    const form = new FormData()
    form.append("files", new File([png], "smoke.png", { type: "image/png" }))
    const upload = await fetch(`${baseUrl}/api/console/media`, {
      method: "POST",
      body: form,
      headers: { cookie },
    })
    const uploaded = (await upload.json()) as {
      items: { key: string; mimeType: string }[]
    }
    const item = uploaded.items[0]
    if (!item) throw new Error("Media upload returned no item")

    const media = await fetch(`${baseUrl}/media/${item.key}`)
    if (
      media.status !== 200 ||
      media.headers.get("content-type") !== "image/png" ||
      (await media.arrayBuffer()).byteLength === 0
    ) {
      throw new Error("Uploaded media could not be served")
    }

    await sql`delete from post where id = ${postId}`
    await sql`delete from media where key = ${item.key}`
    await sql`
      update profile set display_name = ${originalDisplayName} where id = 1
    `
  } finally {
    await browser.close()
  }

  await sql`delete from "user" where id = ${smokeUserId}`
  console.log(
    JSON.stringify(
      {
        ok: true,
        routes: adminRoutes.length,
        profileSaved: true,
        blogCreated: true,
        blogPublished: true,
        markdownAutoformat: true,
        slashMenuVisible: true,
        editors: editorRoutes.length,
        mediaUploaded: true,
        unauthorizedMedia: 401,
      },
      null,
      2
    )
  )
}

main()
  .catch((error: unknown) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(async () => {
    await sql.end()
  })
