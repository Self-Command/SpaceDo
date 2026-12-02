import { describe, expect, it } from "vitest"

import type { Block } from "@/features/blocks/data/blocks"
import type { Doc } from "@/features/doc/types/document"

import {
  resolvePublicBlocks,
  resolvePublicComponentDocs,
  type RegistryOverrideLike,
} from "./registry-resolver"

function block(name: string, title: string): Block {
  return {
    categories: ["marketing"],
    description: `${title} source`,
    name,
    title,
  } as Block
}

function doc(slug: string, title: string): Doc {
  return {
    content: "",
    metadata: {
      category: "components",
      createdAt: "2026-01-01",
      description: `${title} source`,
      title,
      updatedAt: "2026-01-01",
    },
    slug,
  }
}

function override(
  name: string,
  input: Partial<RegistryOverrideLike> = {}
): RegistryOverrideLike {
  return {
    category: "",
    description: "",
    enabled: true,
    href: "",
    name,
    previewMediaId: null,
    sortOrder: 0,
    title: "",
    updatedAt: "2026-01-01T00:00:00.000Z",
    ...input,
  }
}

describe("registry public resolver", () => {
  it("hides disabled blocks and applies order", () => {
    const result = resolvePublicBlocks(
      [block("a", "A"), block("b", "B"), block("c", "C")],
      [
        override("a", { sortOrder: 2 }),
        override("b", { enabled: false }),
        override("c", { sortOrder: 1 }),
      ]
    )

    expect(result.map((item) => item.name)).toEqual(["c", "a"])
  })

  it("applies title, description, href and preview to blocks", () => {
    const [result] = resolvePublicBlocks(
      [block("a", "A")],
      [
        override("a", {
          category: "application",
          description: "New description",
          href: "/custom",
          previewMediaId: "media-1",
          title: "New title",
        }),
      ],
      new Map([["media-1", { key: "preview.png" }]])
    )

    expect(result).toMatchObject({
      categories: ["application"],
      description: "New description",
      hasDescriptionOverride: true,
      hasTitleOverride: true,
      overrideHref: "/custom",
      overridePreviewUrl: "/media/preview.png",
      title: "New title",
    })
  })

  it("uses the newest duplicate override deterministically", () => {
    const [result] = resolvePublicBlocks(
      [block("a", "A")],
      [
        override("a", {
          title: "Older",
          updatedAt: "2026-01-01T00:00:00.000Z",
        }),
        override("a", {
          title: "Newer",
          updatedAt: "2026-02-01T00:00:00.000Z",
        }),
      ]
    )

    expect(result.title).toBe("Newer")
  })

  it("applies component metadata, href and order", () => {
    const result = resolvePublicComponentDocs(
      [doc("a", "A"), doc("b", "B")],
      [
        override("a", { href: "/external-a", sortOrder: 2 }),
        override("b", { title: "B override", sortOrder: 1 }),
      ]
    )

    expect(result[0]).toMatchObject({
      metadata: { title: "B override" },
      slug: "b",
    })
    expect(result[1]).toMatchObject({
      overrideHref: "/external-a",
      slug: "a",
    })
  })

  it("adds custom blocks that are not backed by source code", () => {
    const result = resolvePublicBlocks(
      [block("source", "Source")],
      [
        override("custom-card", {
          category: "experiments",
          description: "Custom block",
          href: "https://example.com/custom",
          previewMediaId: "media-1",
          title: "Custom card",
        }),
      ],
      new Map([["media-1", { key: "custom.png" }]])
    )

    expect(result.find((item) => item.name === "custom-card")).toMatchObject({
      categories: ["experiments"],
      description: "Custom block",
      isCustom: true,
      overrideHref: "https://example.com/custom",
      overridePreviewUrl: "/media/custom.png",
      title: "Custom card",
    })
  })

  it("adds custom components and ignores custom rows without an href", () => {
    const result = resolvePublicComponentDocs(
      [doc("source", "Source")],
      [
        override("custom-component", {
          href: "/custom-component",
          sortOrder: 1,
          title: "Custom component",
        }),
        override("missing-link", { title: "Missing link" }),
      ]
    )

    expect(result.map((item) => item.slug)).toEqual([
      "source",
      "custom-component",
    ])
    expect(
      result.find((item) => item.slug === "custom-component")
    ).toMatchObject({
      isCustom: true,
      metadata: { title: "Custom component" },
      overrideHref: "/custom-component",
    })
  })

  it("builds internal pages for code-backed custom entries", () => {
    const [result] = resolvePublicBlocks(
      [],
      [
        override("code-only", {
          sourceCode: "function CustomPreview() { return <div /> }",
          title: "Code only",
        }),
      ],
      new Map(),
      {
        customHref: (kind, name) => `/registry/${kind}/${name}`,
      }
    )

    expect(result).toMatchObject({
      isCustom: true,
      overrideHref: "/registry/block/code-only",
      title: "Code only",
    })
  })
})
