export type FontCategory = "sans" | "display" | "mono" | "signature" | "logo"

export type FontChoice = {
  description: string
  id: string
  label: string
  variable: string
}

const CJK_FALLBACK =
  "'PingFang SC','Hiragino Sans GB','Microsoft YaHei','Noto Sans CJK SC','Source Han Sans SC'"

export const FONT_CHOICES: Record<FontCategory, readonly FontChoice[]> = {
  sans: [
    {
      id: "geist",
      label: "Geist",
      description: "中性、耐看的产品型默认字体。",
      variable: "--font-geist-sans",
    },
    {
      id: "inter",
      label: "Inter",
      description: "清晰锐利，界面可读性极佳。",
      variable: "--font-inter",
    },
    {
      id: "manrope",
      label: "Manrope",
      description: "温暖的几何无衬线，适合现代作品集。",
      variable: "--font-manrope",
    },
    {
      id: "space-grotesk",
      label: "Space Grotesk",
      description: "兼具技术感与表现力的展示型无衬线。",
      variable: "--font-space-grotesk",
    },
    {
      id: "bricolage",
      label: "Bricolage Grotesque",
      description: "带俏皮细节的编辑风 grotesque。",
      variable: "--font-bricolage",
    },
  ],
  display: [
    {
      id: "geist",
      label: "Geist",
      description: "与默认界面字体保持一致。",
      variable: "--font-geist-sans",
    },
    {
      id: "playfair",
      label: "Playfair Display",
      description: "高对比度的编辑风标题。",
      variable: "--font-playfair",
    },
    {
      id: "instrument-serif",
      label: "Instrument Serif",
      description: "有个性的现代编辑衬线。",
      variable: "--font-instrument-serif",
    },
    {
      id: "bricolage",
      label: "Bricolage Grotesque",
      description: "大胆、现代、略带怪趣的标题。",
      variable: "--font-bricolage",
    },
    {
      id: "syne",
      label: "Syne",
      description: "时尚感强的几何展示字体。",
      variable: "--font-syne",
    },
  ],
  mono: [
    {
      id: "paper-mono",
      label: "Paper Mono",
      description: "站点当前的编辑风等宽字体。",
      variable: "--font-paper-mono",
    },
    {
      id: "jetbrains-mono",
      label: "JetBrains Mono",
      description: "专为代码与技术标签设计。",
      variable: "--font-jetbrains-mono",
    },
    {
      id: "space-mono",
      label: "Space Mono",
      description: "有性格的复古未来主义等宽字体。",
      variable: "--font-space-mono",
    },
  ],
  signature: [
    {
      id: "system-handwriting",
      label: "System Handwriting",
      description: "系统手写体，无需额外下载。",
      variable: "--font-system-handwriting",
    },
    {
      id: "caveat",
      label: "Caveat",
      description: "轻松自然的马克笔签名。",
      variable: "--font-caveat",
    },
    {
      id: "dancing-script",
      label: "Dancing Script",
      description: "亲和流畅的手写签名。",
      variable: "--font-dancing-script",
    },
    {
      id: "great-vibes",
      label: "Great Vibes",
      description: "优雅正式的书法签名。",
      variable: "--font-great-vibes",
    },
    {
      id: "allura",
      label: "Allura",
      description: "适合证书与签名的精致手写体。",
      variable: "--font-allura",
    },
    {
      id: "mrs-saint-delafield",
      label: "Mrs Saint Delafield",
      description: "细笔奢华、对比强烈的高级签名。",
      variable: "--font-mrs-saint-delafield",
    },
    {
      id: "alex-brush",
      label: "Alex Brush",
      description: "富有表现力的毛笔签名字体。",
      variable: "--font-alex-brush",
    },
    {
      id: "kalam",
      label: "Kalam",
      description: "松弛自然的手写便签风格。",
      variable: "--font-kalam",
    },
    {
      id: "ma-shan-zheng",
      label: "Ma Shan Zheng",
      description: "适合中文签名的毛笔行书。",
      variable: "--font-ma-shan-zheng",
    },
  ],
  logo: [
    {
      id: "geist",
      label: "Geist",
      description: "干净利落的产品字标。",
      variable: "--font-geist-sans",
    },
    {
      id: "space-grotesk",
      label: "Space Grotesk",
      description: "技术感强且有辨识度的字标。",
      variable: "--font-space-grotesk",
    },
    {
      id: "bricolage",
      label: "Bricolage Grotesque",
      description: "创意编辑风字标。",
      variable: "--font-bricolage",
    },
    {
      id: "syne",
      label: "Syne",
      description: "时尚与文化感兼备的字标。",
      variable: "--font-syne",
    },
    {
      id: "monoton",
      label: "Monoton",
      description: "复古霓虹展示字形。",
      variable: "--font-monoton",
    },
    {
      id: "instrument-serif",
      label: "Instrument Serif",
      description: "高级编辑风字标。",
      variable: "--font-instrument-serif",
    },
  ],
}

export type TypographySettings = {
  display: string
  logo: string
  mono: string
  sans: string
  signature: string
}

export const DEFAULT_TYPOGRAPHY: TypographySettings = {
  display: "geist",
  logo: "geist",
  mono: "paper-mono",
  sans: "geist",
  signature: "system-handwriting",
}

export function resolveFontChoice(
  category: FontCategory,
  id: string | undefined | null
) {
  return (
    FONT_CHOICES[category].find((choice) => choice.id === id) ??
    FONT_CHOICES[category].find(
      (choice) => choice.id === DEFAULT_TYPOGRAPHY[category]
    ) ??
    FONT_CHOICES[category][0]
  )
}

export function resolveFontStack(
  category: FontCategory,
  id: string | undefined | null
) {
  const choice = resolveFontChoice(category, id)
  const generic =
    category === "mono"
      ? "monospace"
      : category === "signature"
        ? "cursive"
        : "sans-serif"

  return `var(${choice.variable}),${CJK_FALLBACK},${generic}`
}

export function getTypographyCssVariables(
  typography: Partial<TypographySettings> | null | undefined
) {
  return {
    "--font-display": resolveFontStack("display", typography?.display),
    "--font-handwritten": resolveFontStack("signature", typography?.signature),
    "--font-logo": resolveFontStack("logo", typography?.logo),
    "--font-mono": resolveFontStack("mono", typography?.mono),
    "--font-sans": resolveFontStack("sans", typography?.sans),
  } satisfies Record<string, string>
}
