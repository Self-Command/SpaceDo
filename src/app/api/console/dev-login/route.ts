import { createHmac, randomUUID } from "node:crypto"
import { NextResponse } from "next/server"
import { getDb, schema } from "@/db"

import { isAdminDevLoginEnabled } from "@/lib/env"

export const runtime = "nodejs"

const DEV_USER_ID = "spacedo-local-admin"
const DEV_USER_EMAIL = "local-admin@spacedo.local"
const SESSION_TOKEN_COOKIE = "better-auth.session_token"

export async function GET(request: Request) {
  const url = new URL(request.url)

  if (
    !isAdminDevLoginEnabled() ||
    !["localhost", "127.0.0.1", "::1"].includes(url.hostname)
  ) {
    return new NextResponse("Not found", { status: 404 })
  }

  const secret = process.env.BETTER_AUTH_SECRET?.trim()
  if (!secret || secret.length < 32) {
    return new NextResponse("Admin auth is not configured", { status: 503 })
  }

  const now = new Date()
  const token = randomUUID()
  const signature = createHmac("sha256", secret).update(token).digest("base64")
  const expiresAt = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000)

  const db = getDb()

  await db
    .insert(schema.user)
    .values({
      id: DEV_USER_ID,
      name: "Local Admin",
      email: DEV_USER_EMAIL,
      emailVerified: true,
      createdAt: now,
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: schema.user.id,
      set: { name: "Local Admin", updatedAt: now },
    })

  await db.insert(schema.session).values({
    id: randomUUID(),
    expiresAt,
    token,
    userId: DEV_USER_ID,
    createdAt: now,
    updatedAt: now,
  })

  const locale = url.searchParams.get("locale") === "en" ? "en" : "zh"
  const response = NextResponse.redirect(
    new URL(locale === "en" ? "/en/console" : "/console", request.url)
  )

  response.cookies.set(SESSION_TOKEN_COOKIE, `${token}.${signature}`, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: false,
    maxAge: 30 * 24 * 60 * 60,
  })

  return response
}
