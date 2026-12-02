import type { CSSProperties } from "react"

export const IMAGE_FIT_VALUES = [
  "cover",
  "contain",
  "fill",
  "none",
  "scale-down",
] as const

export type ImageFit = (typeof IMAGE_FIT_VALUES)[number]

export const IMAGE_FIT_SCENES = [
  { key: "default", label: "默认图片", defaultValue: "cover" },
  { key: "blogCard", label: "博客列表封面", defaultValue: "cover" },
  { key: "blogHero", label: "博客详情头图", defaultValue: "cover" },
  { key: "craft", label: "Craft 图片与视频", defaultValue: "cover" },
  { key: "blockPreview", label: "Block 预览图", defaultValue: "cover" },
  { key: "componentPreview", label: "Component 预览图", defaultValue: "cover" },
  { key: "avatar", label: "头像", defaultValue: "cover" },
  { key: "logo", label: "公司 / 赞助商 Logo", defaultValue: "contain" },
  { key: "mediaThumbnail", label: "媒体库缩略图", defaultValue: "cover" },
] as const

export type ImageFitScene = (typeof IMAGE_FIT_SCENES)[number]["key"]

export type ImageFitSettings = Record<ImageFitScene, ImageFit>

export const DEFAULT_IMAGE_FIT_SETTINGS = Object.fromEntries(
  IMAGE_FIT_SCENES.map((scene) => [scene.key, scene.defaultValue])
) as ImageFitSettings

export function isImageFit(value: unknown): value is ImageFit {
  return (
    typeof value === "string" &&
    (IMAGE_FIT_VALUES as readonly string[]).includes(value)
  )
}

export function resolveImageFitSettings(value: unknown): ImageFitSettings {
  const source =
    value && typeof value === "object" && !Array.isArray(value)
      ? (value as Record<string, unknown>)
      : {}

  return Object.fromEntries(
    IMAGE_FIT_SCENES.map((scene) => [
      scene.key,
      isImageFit(source[scene.key]) ? source[scene.key] : scene.defaultValue,
    ])
  ) as ImageFitSettings
}

export function getImageFitCssVariables(settings: ImageFitSettings) {
  return Object.fromEntries(
    IMAGE_FIT_SCENES.map((scene) => [
      `--image-fit-${scene.key}`,
      settings[scene.key],
    ])
  ) as Record<string, string>
}

export function imageFitStyle(
  scene: ImageFitScene,
  fallback: ImageFit = "cover"
) {
  return {
    objectFit:
      `var(--image-fit-${scene}, ${fallback})` as CSSProperties["objectFit"],
  }
}
