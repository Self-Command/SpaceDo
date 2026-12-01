import { describe, expect, it } from "vitest"

import { messages } from "./messages"

function flattenMessages(
  value: Record<string, unknown>,
  prefix = ""
): Map<string, string> {
  const flattened = new Map<string, string>()

  for (const [key, child] of Object.entries(value)) {
    const path = prefix ? `${prefix}.${key}` : key

    if (typeof child === "string") {
      flattened.set(path, child)
      continue
    }

    if (child && typeof child === "object" && !Array.isArray(child)) {
      for (const [nestedKey, nestedValue] of flattenMessages(
        child as Record<string, unknown>,
        path
      )) {
        flattened.set(nestedKey, nestedValue)
      }
    }
  }

  return flattened
}

function getPlaceholders(message: string): string[] {
  const placeholders = new Set<string>()
  const identifier = /^[a-zA-Z][a-zA-Z0-9_]*$/

  function visit(start: number, end: number) {
    let index = start

    while (index < end) {
      if (message[index] !== "{") {
        index += 1
        continue
      }

      let depth = 0
      let close = index

      for (; close < end; close += 1) {
        if (message[close] === "{") depth += 1
        if (message[close] === "}") depth -= 1
        if (depth === 0) break
      }

      if (depth !== 0) break

      const content = message.slice(index + 1, close)
      const topLevelComma = findTopLevelComma(content)
      const argument = (
        topLevelComma === -1 ? content : content.slice(0, topLevelComma)
      ).trim()

      if (identifier.test(argument)) {
        placeholders.add(argument)
      }

      visit(index + 1, close)
      index = close + 1
    }
  }

  visit(0, message.length)
  return [...placeholders].sort()
}

function findTopLevelComma(value: string): number {
  let depth = 0

  for (let index = 0; index < value.length; index += 1) {
    if (value[index] === "{") depth += 1
    if (value[index] === "}") depth -= 1
    if (value[index] === "," && depth === 0) return index
  }

  return -1
}

describe("translations", () => {
  const zh = flattenMessages(messages.zh)
  const en = flattenMessages(messages.en)

  it("has identical translation keys in Chinese and English", () => {
    expect([...zh.keys()].sort()).toEqual([...en.keys()].sort())
  })

  it("has identical ICU placeholders for every message", () => {
    for (const [key, zhMessage] of zh) {
      const enMessage = en.get(key)

      expect(enMessage, `Missing English message for ${key}`).toBeDefined()
      expect(
        getPlaceholders(zhMessage),
        `Placeholder mismatch for ${key}`
      ).toEqual(getPlaceholders(enMessage ?? ""))
    }
  })

  it("ignores plural branch literals while finding nested arguments", () => {
    const message =
      "{count, plural, =0 {No bookmarks} one {{name} has one bookmark} other {# bookmarks}}"

    expect(getPlaceholders(message)).toEqual(["count", "name"])
  })

  it("does not contain empty message values", () => {
    for (const [locale, catalog] of Object.entries({ zh, en })) {
      for (const [key, message] of catalog) {
        expect(message.trim(), `Empty ${locale} message at ${key}`).not.toBe("")
      }
    }
  })
})
