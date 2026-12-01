import fs from "node:fs"
import path from "node:path"
import process from "node:process"
import { parse } from "@formatjs/icu-messageformat-parser"

const messagesDir = path.join(process.cwd(), "src/i18n/messages")
const locales = ["zh", "en"]

function flatten(value, prefix = "", output = new Map()) {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    for (const [key, child] of Object.entries(value)) {
      flatten(child, prefix ? `${prefix}.${key}` : key, output)
    }
    return output
  }

  output.set(prefix, value)
  return output
}

function getArguments(message) {
  const args = new Set()

  for (const element of parse(message)) {
    collectArguments(element, args)
  }

  return [...args].sort()
}

function collectArguments(element, args) {
  if (element.type === "argument" || element.type === "number") {
    args.add(element.value)
  }

  if (element.type === "plural" || element.type === "select") {
    args.add(element.value)
    for (const option of Object.values(element.options)) {
      for (const child of option.value) collectArguments(child, args)
    }
  }

  if (element.type === "tag") {
    for (const child of element.children) collectArguments(child, args)
  }
}

const namespaces = fs
  .readdirSync(path.join(messagesDir, "zh"))
  .filter((file) => file.endsWith(".json"))
  .map((file) => path.basename(file, ".json"))
  .sort()

const catalogs = Object.fromEntries(
  locales.map((locale) => [
    locale,
    Object.fromEntries(
      namespaces.map((namespace) => [
        namespace,
        JSON.parse(
          fs.readFileSync(
            path.join(messagesDir, locale, `${namespace}.json`),
            "utf8"
          )
        ),
      ])
    ),
  ])
)

let failures = 0

function fail(message) {
  failures += 1
  console.error(message)
}

for (const namespace of namespaces) {
  const zh = flatten(catalogs.zh[namespace])
  const en = flatten(catalogs.en[namespace])
  const allKeys = new Set([...zh.keys(), ...en.keys()])

  for (const key of allKeys) {
    const zhValue = zh.get(key)
    const enValue = en.get(key)
    const location = `${namespace}.${key}`

    if (typeof zhValue !== "string" || !zhValue.trim()) {
      fail(`[zh] ${location}: missing or empty`)
    }

    if (typeof enValue !== "string" || !enValue.trim()) {
      fail(`[en] ${location}: missing or empty`)
    }

    if (typeof zhValue !== "string" || typeof enValue !== "string") {
      continue
    }

    const zhArgs = getArguments(zhValue)
    const enArgs = getArguments(enValue)

    if (zhArgs.join("\u0000") !== enArgs.join("\u0000")) {
      fail(
        `[icu] ${location}: zh {${zhArgs.join(", ")}} != en {${enArgs.join(", ")}}`
      )
    }
  }
}

if (failures > 0) {
  console.error(`\n${failures} i18n problem(s) found.`)
  process.exit(1)
}

console.log(
  `i18n OK: ${namespaces.length} namespaces × ${locales.length} locales`
)
