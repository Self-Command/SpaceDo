import { describe, expect, it } from "vitest"

import { findUnknownVariables, renderTemplate } from "./template"

describe("renderTemplate", () => {
  it("fills placeholders", () => {
    expect(
      renderTemplate("{postTitle} – {name}", {
        postTitle: "Hello",
        name: "BY9700",
      })
    ).toBe("Hello – BY9700")
  })

  it("drops separators left by empty variables", () => {
    expect(renderTemplate("{name} – {jobTitle}", { name: "BY9700" })).toBe(
      "BY9700"
    )
    expect(renderTemplate("{jobTitle} | {name}", { name: "BY9700" })).toBe(
      "BY9700"
    )
  })

  it("keeps separators between filled parts", () => {
    expect(
      renderTemplate("{name} – {jobTitle} – Blog", { name: "A", jobTitle: "B" })
    ).toBe("A – B – Blog")
  })

  it("collapses whitespace", () => {
    expect(renderTemplate("  {name}\n\nmore  ", { name: "Hi" })).toBe("Hi more")
  })

  it("keeps paragraphs in multiline mode", () => {
    expect(
      renderTemplate(
        "I am {name}.  \n\n\n\n Second   line.",
        { name: "A" },
        { multiline: true }
      )
    ).toBe("I am A.\n\nSecond line.")
  })

  it("leaves unknown placeholders as written", () => {
    expect(renderTemplate("{nope} text", {})).toBe("{nope} text")
  })
})

describe("findUnknownVariables", () => {
  it("lists placeholders that are not allowed, once", () => {
    expect(
      findUnknownVariables("{name} {postTitle} {postTitle} {x}", ["name"])
    ).toEqual(["postTitle", "x"])
  })

  it("returns nothing for valid templates", () => {
    expect(findUnknownVariables("{name} – Blog", ["name"])).toEqual([])
  })
})
