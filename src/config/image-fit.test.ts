import { describe, expect, it } from "vitest"

import {
  DEFAULT_IMAGE_FIT_SETTINGS,
  getImageFitCssVariables,
  resolveImageFitSettings,
} from "./image-fit"

describe("image fit settings", () => {
  it("provides defaults for every image scene", () => {
    expect(DEFAULT_IMAGE_FIT_SETTINGS).toMatchObject({
      avatar: "cover",
      blogCard: "cover",
      blogHero: "cover",
      blockPreview: "cover",
      componentPreview: "cover",
      craft: "cover",
      default: "cover",
      logo: "contain",
      mediaThumbnail: "cover",
    })
  })

  it("sanitizes unknown values and emits css variables", () => {
    const resolved = resolveImageFitSettings({
      blogCard: "contain",
      logo: "invalid",
    })

    expect(resolved.blogCard).toBe("contain")
    expect(resolved.logo).toBe("contain")
    expect(getImageFitCssVariables(resolved)).toMatchObject({
      "--image-fit-blogCard": "contain",
      "--image-fit-logo": "contain",
    })
  })
})
