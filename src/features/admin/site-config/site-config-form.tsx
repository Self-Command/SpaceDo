"use client"

import * as React from "react"
import {
  ArrowDownIcon,
  ArrowUpIcon,
  AwardIcon,
  ChevronRightIcon,
  HashIcon,
  Loader2Icon,
  MenuIcon,
  PaletteIcon,
  PanelBottomIcon,
  PlugZapIcon,
  PlusIcon,
  RotateCcwIcon,
  SaveIcon,
  SlidersHorizontalIcon,
  Trash2Icon,
  type LucideIcon,
} from "lucide-react"
import { useTranslations } from "next-intl"

import { FEATURES } from "@/config/features"
import {
  DEFAULT_TYPOGRAPHY,
  FONT_CHOICES,
  type FontCategory,
} from "@/config/fonts"
import {
  DEFAULT_IMAGE_FIT_SETTINGS,
  IMAGE_FIT_VALUES,
} from "@/config/image-fit"
import {
  FOOTER_ITEMS,
  HEADER_ACTIONS,
  MAIN_NAV,
  MOBILE_NAV,
  MORE_NAV,
} from "@/config/site"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Field, FieldContent, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import { NUMBERS } from "@/features/portfolio/data/numbers"

import { SortableList } from "../components/form/sortable-list"
import { saveSiteConfigAction } from "./config-actions"

type ConfigValue =
  | boolean
  | number
  | string
  | null
  | ConfigValue[]
  | { [key: string]: ConfigValue }

type SectionKey =
  | "appearance"
  | "navigation"
  | "footer"
  | "features"
  | "numbers"
  | "recognition"
  | "integrations"

type Section = {
  defaultValue: ConfigValue
  description: string
  key: SectionKey
  title: string
}

const NAV_DEFAULT = (items: typeof MAIN_NAV) =>
  items.map((item) => ({
    enabled: true,
    href: item.href,
    key: item.key,
    titleEn: "",
    titleZh: "",
  }))

const HEADER_ACTION_DEFAULT = HEADER_ACTIONS.map((item) => ({
  enabled: true,
  key: item.key,
}))

const FOOTER_ITEM_DEFAULT = FOOTER_ITEMS.map((item) => ({
  enabled: true,
  href: "",
  key: item.key,
  labelEn: "",
  labelZh: "",
  valueEn: "",
  valueZh: "",
}))

const NAV_KEY_OPTIONS = [
  ["home", "首页"],
  ["blog", "博客"],
  ["bookmarks", "收藏"],
  ["insights", "数据洞察"],
  ["testimonials", "推荐语"],
  ["timeline", "时间线"],
  ["stats", "统计"],
  ["resume", "简历"],
  ["chat", "问答"],
] as const

const HEADER_ACTION_OPTIONS = [
  ["command", "全局命令菜单"],
  ["github", "GitHub 星标"],
  ["language", "语言切换"],
  ["sound", "声音开关"],
  ["theme", "主题切换"],
] as const

const FOOTER_ITEM_OPTIONS = [
  ["craftedBy", "创作者"],
  ["build", "构建版本"],
  ["date", "构建日期"],
  ["registry", "Registry 数量"],
  ["deployedOn", "部署平台"],
  ["sourceCode", "源代码"],
  ["license", "许可证"],
  ["typeface", "字体"],
  ["stack", "技术栈"],
  ["analytics", "统计平台"],
  ["forAgents", "AI 资源"],
  ["inspiredBy", "灵感来源"],
  ["links", "社交链接"],
  ["approvedBy", "签名认证"],
  ["custom", "自定义字段"],
] as const

const SECTIONS: Section[] = [
  {
    key: "appearance",
    title: "外观与字体",
    description:
      "封面悬停颜色、各场景图片展示模式、全局正文/标题字体、页面文字 Logo 和动态签名字体。",
    defaultValue: {
      grayscaleCovers: false,
      imageFit: { ...DEFAULT_IMAGE_FIT_SETTINGS },
      typography: { ...DEFAULT_TYPOGRAPHY },
    },
  },
  {
    key: "navigation",
    title: "导航",
    description:
      "页头动作、主导航、More 和移动端菜单；支持拖拽排序、中英文标题和启停。",
    defaultValue: {
      actions: HEADER_ACTION_DEFAULT,
      main: NAV_DEFAULT(MAIN_NAV),
      moreLabelEn: "",
      moreLabelZh: "",
      more: NAV_DEFAULT(MORE_NAV),
      mobile: NAV_DEFAULT(MOBILE_NAV),
    },
  },
  {
    key: "footer",
    title: "页脚",
    description: "页脚字段、标题、说明、链接、分栏和版权；字段顺序可拖拽。",
    defaultValue: {
      columns: [],
      copyright: "",
      descriptionEn: "",
      descriptionZh: "",
      items: FOOTER_ITEM_DEFAULT,
      links: [],
      titleEn: "",
      titleZh: "",
    },
  },
  {
    key: "features",
    title: "Feature Flags",
    description: "所有系统能力的启停；不会限制后台管理入口。",
    defaultValue: { ...FEATURES },
  },
  {
    key: "numbers",
    title: "Numbers",
    description: "首页和 /stats 的数字、来源、排序和可见性。",
    defaultValue: Object.entries(NUMBERS).map(([key, value], order) => ({
      key,
      label: "",
      order,
      source: "",
      value,
      visible: true,
    })),
  },
  {
    key: "recognition",
    title: "Recognition",
    description: "奖项、认证、著作权和商标的统一列表。",
    defaultValue: [],
  },
  {
    key: "integrations",
    title: "Integrations",
    description: "GitHub Contributions、Insights 和 WakaTime 的连接配置。",
    defaultValue: {
      githubContributions: { enabled: true, endpoint: "" },
      insights: { enabled: true, endpoint: "", projectId: "" },
      wakatime: { enabled: true },
    },
  },
]

const SECTION_META: Record<
  SectionKey,
  { description: string; icon: LucideIcon }
> = {
  appearance: {
    description: "字体、封面与图片展示策略",
    icon: PaletteIcon,
  },
  navigation: {
    description: "页头动作、桌面与移动端菜单",
    icon: MenuIcon,
  },
  footer: {
    description: "页脚字段、链接和分栏",
    icon: PanelBottomIcon,
  },
  features: {
    description: "站点能力的统一启停",
    icon: SlidersHorizontalIcon,
  },
  numbers: {
    description: "公开数字与展示顺序",
    icon: HashIcon,
  },
  recognition: {
    description: "奖项、认证和凭证",
    icon: AwardIcon,
  },
  integrations: {
    description: "第三方数据连接",
    icon: PlugZapIcon,
  },
}

const SECTION_GROUPS: Array<{ keys: SectionKey[]; label: string }> = [
  {
    label: "站点体验",
    keys: ["appearance", "navigation", "footer"],
  },
  {
    label: "内容数据",
    keys: ["numbers", "recognition"],
  },
  {
    label: "系统能力",
    keys: ["features", "integrations"],
  },
]

const FIELD_LABELS: Record<string, string> = {
  actions: "页头动作",
  award: "奖项详情",
  avatar: "头像",
  blockPreview: "Block 预览图",
  componentPreview: "Component 预览图",
  blogCard: "博客列表封面",
  blogHero: "博客详情头图",
  body: "说明",
  category: "分类",
  columns: "分栏",
  copyright: "版权",
  credential: "凭证详情",
  date: "日期",
  default: "默认图片",
  description: "描述",
  descriptionEn: "英文描述",
  descriptionZh: "中文描述",
  display: "标题字体",
  enabled: "启用",
  endpoint: "接口地址",
  grade: "级别",
  githubContributions: "GitHub 贡献",
  grayscaleCovers: "封面默认黑白（悬浮恢复颜色）",
  href: "链接",
  imageFit: "图片展示模式",
  items: "页脚字段",
  key: "标识",
  kind: "类型",
  label: "标签",
  labelEn: "英文标签",
  labelZh: "中文标签",
  links: "链接",
  logo: "页面文字 Logo",
  main: "主导航",
  mediaThumbnail: "媒体库缩略图",
  mobile: "移动端菜单",
  mono: "代码字体",
  more: "More 菜单",
  moreLabelEn: "More 英文标题",
  moreLabelZh: "More 中文标题",
  name: "名称",
  order: "排序",
  prize: "奖项",
  projectId: "项目 ID",
  referenceLink: "参考链接",
  sans: "全局正文字体",
  signature: "动态签名字体",
  source: "来源",
  insights: "Insights",
  title: "标题",
  titleEn: "英文标题",
  titleZh: "中文标题",
  typography: "字体系统",
  craft: "Craft 图片与视频",
  valueEn: "英文内容",
  valueZh: "中文内容",
  value: "数值",
  visible: "显示",
  wakatime: "WakaTime",
}

const MULTILINE_KEYS = new Set([
  "body",
  "bodyEn",
  "bodyZh",
  "description",
  "descriptionEn",
  "descriptionZh",
])

function isRecord(value: ConfigValue): value is { [key: string]: ConfigValue } {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value)
}

function clone<T extends ConfigValue>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T
}

function mergeDefaults(defaultValue: ConfigValue, value: unknown): ConfigValue {
  if (Array.isArray(defaultValue)) {
    return Array.isArray(value)
      ? clone(value as ConfigValue[])
      : clone(defaultValue as ConfigValue[])
  }

  if (isRecord(defaultValue)) {
    if (!isRecord(value as ConfigValue)) return clone(defaultValue)

    return Object.fromEntries(
      Object.entries(defaultValue).map(([key, fallback]) => [
        key,
        mergeDefaults(fallback, (value as Record<string, unknown>)[key]),
      ])
    )
  }

  return (value === undefined ? defaultValue : value) as ConfigValue
}

function updateAtPath(
  root: ConfigValue,
  path: Array<string | number>,
  next: ConfigValue
): ConfigValue {
  if (path.length === 0) return next

  const [head, ...tail] = path
  if (Array.isArray(root)) {
    const copy = [...root]
    copy[Number(head)] = updateAtPath(copy[Number(head)], tail, next)
    return copy
  }

  if (isRecord(root)) {
    return {
      ...root,
      [String(head)]: updateAtPath(root[String(head)], tail, next),
    }
  }

  return next
}

function fieldLabel(key: string) {
  return FIELD_LABELS[key] ?? key.replace(/([A-Z])/g, " $1")
}

function arrayTemplate(
  sectionKey: SectionKey,
  path: Array<string | number>
): ConfigValue {
  const last = String(path[path.length - 1] ?? "")

  if (
    sectionKey === "navigation" &&
    ["main", "more", "mobile"].includes(last)
  ) {
    return {
      enabled: true,
      href: "/",
      key: "home",
      titleEn: "",
      titleZh: "",
    }
  }

  if (sectionKey === "navigation" && last === "actions") {
    return { enabled: true, key: "command" }
  }

  if (sectionKey === "footer" && last === "columns") {
    return {
      bodyEn: "",
      bodyZh: "",
      enabled: true,
      links: [],
      titleEn: "",
      titleZh: "",
    }
  }

  if (sectionKey === "footer" && last === "items") {
    return {
      enabled: true,
      href: "",
      key: "custom",
      labelEn: "",
      labelZh: "",
      valueEn: "",
      valueZh: "",
    }
  }

  if (last === "links") {
    return { enabled: true, href: "/", labelEn: "", labelZh: "" }
  }

  if (sectionKey === "numbers") {
    return { key: "", label: "", order: 0, source: "", value: 0, visible: true }
  }

  if (sectionKey === "recognition") {
    return {
      award: {
        date: "",
        description: "",
        grade: "",
        id: "",
        prize: "",
        referenceLink: "",
        title: "",
      },
      date: "",
      key: "",
      kind: "award",
    }
  }

  return {}
}

type FieldOption = {
  description?: string
  fontFamily?: string
  label: string
  value: string
}

function getFieldOptions(
  sectionKey: SectionKey,
  path: Array<string | number>,
  fieldKey: string
): FieldOption[] | undefined {
  if (
    sectionKey === "navigation" &&
    fieldKey === "key" &&
    path[0] === "actions"
  ) {
    return HEADER_ACTION_OPTIONS.map(([value, label]) => ({ label, value }))
  }

  if (
    sectionKey === "navigation" &&
    fieldKey === "key" &&
    ["main", "more", "mobile"].includes(String(path[0]))
  ) {
    return NAV_KEY_OPTIONS.map(([value, label]) => ({ label, value }))
  }

  if (sectionKey === "footer" && fieldKey === "key" && path[0] === "items") {
    return FOOTER_ITEM_OPTIONS.map(([value, label]) => ({ label, value }))
  }

  if (
    sectionKey === "appearance" &&
    path[0] === "imageFit" &&
    Object.hasOwn(DEFAULT_IMAGE_FIT_SETTINGS, fieldKey)
  ) {
    return IMAGE_FIT_VALUES.map((value) => ({
      label:
        value === "cover"
          ? "裁切填充（cover）"
          : value === "contain"
            ? "完整显示（contain）"
            : value === "fill"
              ? "拉伸填满（fill）"
              : value === "none"
                ? "原始尺寸（none）"
                : "缩小适应（scale-down）",
      value,
    }))
  }

  if (
    sectionKey === "appearance" &&
    path[0] === "typography" &&
    Object.hasOwn(FONT_CHOICES, fieldKey)
  ) {
    return FONT_CHOICES[fieldKey as FontCategory].map((choice) => ({
      description: choice.description,
      fontFamily: `var(${choice.variable})`,
      label: choice.label,
      value: choice.id,
    }))
  }

  return undefined
}

function ConfigPrimitive({
  fieldKey,
  onChange,
  options,
  value,
}: {
  fieldKey: string
  onChange: (value: ConfigValue) => void
  options?: FieldOption[]
  value: ConfigValue
}) {
  if (typeof value === "boolean") {
    return (
      <Field
        orientation="horizontal"
        className="rounded-lg border border-line p-3"
      >
        <FieldContent>
          <FieldLabel>{fieldLabel(fieldKey)}</FieldLabel>
        </FieldContent>
        <Switch
          checked={value}
          onCheckedChange={(checked) => onChange(checked)}
        />
      </Field>
    )
  }

  if (typeof value === "number") {
    return (
      <Field>
        <FieldLabel>{fieldLabel(fieldKey)}</FieldLabel>
        <Input
          type="number"
          value={value}
          onChange={(event) => onChange(Number(event.target.value))}
        />
      </Field>
    )
  }

  if (options && options.length > 0) {
    const current = String(value ?? options[0].value)

    return (
      <Field>
        <FieldLabel>{fieldLabel(fieldKey)}</FieldLabel>
        <Select
          value={current}
          onValueChange={(next) => {
            if (next != null) onChange(next)
          }}
        >
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {options.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                <span className="flex flex-col items-start gap-0.5">
                  <span
                    className="text-sm"
                    style={
                      option.fontFamily
                        ? { fontFamily: option.fontFamily }
                        : undefined
                    }
                  >
                    {option.label}
                  </span>
                  {option.description && (
                    <span className="text-xs text-muted-foreground">
                      {option.description}
                    </span>
                  )}
                </span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>
    )
  }

  if (MULTILINE_KEYS.has(fieldKey)) {
    return (
      <Field>
        <FieldLabel>{fieldLabel(fieldKey)}</FieldLabel>
        <Textarea
          rows={3}
          value={value == null ? "" : String(value)}
          onChange={(event) => onChange(event.target.value)}
        />
      </Field>
    )
  }

  return (
    <Field>
      <FieldLabel>{fieldLabel(fieldKey)}</FieldLabel>
      <Input
        value={value == null ? "" : String(value)}
        onChange={(event) => onChange(event.target.value)}
      />
    </Field>
  )
}

type ConfigArrayEntry = {
  id: string
  value: ConfigValue
}

function ConfigArrayEditor({
  fieldKey,
  onChange,
  path,
  sectionKey,
  value,
}: {
  fieldKey: string
  onChange: (path: Array<string | number>, value: ConfigValue) => void
  path: Array<string | number>
  sectionKey: SectionKey
  value: ConfigValue[]
}) {
  const seenIds = new Map<string, number>()
  const entries: ConfigArrayEntry[] = value.map((item, index) => {
    const itemRecord = isRecord(item) ? item : undefined
    const sourceId =
      itemRecord &&
      ["key", "id", "name", "slug"].reduce<string | null>((found, field) => {
        if (found) return found
        const candidate = itemRecord[field]
        return typeof candidate === "string" && candidate.trim()
          ? candidate.trim()
          : null
      }, null)
    const baseId = `${path.join(".")}:${sourceId ?? `index-${index}`}`
    const duplicateIndex = seenIds.get(baseId) ?? 0
    seenIds.set(baseId, duplicateIndex + 1)
    const id = `${baseId}:${duplicateIndex}`

    return { id, value: item }
  })

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <div>
          <span className="text-sm font-medium">{fieldLabel(fieldKey)}</span>
          <p className="text-xs text-muted-foreground">
            按住左侧手柄拖动即可调整顺序。
          </p>
        </div>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() =>
            onChange(path, [...value, arrayTemplate(sectionKey, path)])
          }
        >
          <PlusIcon />
          新增
        </Button>
      </div>

      {value.length === 0 ? (
        <p className="rounded-xl border border-dashed border-line p-4 text-sm text-muted-foreground">
          暂无配置。
        </p>
      ) : (
        <SortableList
          items={entries}
          getId={(entry) => entry.id}
          dragLabel="拖动调整顺序"
          onReorder={(next) =>
            onChange(
              path,
              next.map((entry) => entry.value)
            )
          }
          renderItem={(entry, index) => (
            <div className="flex flex-col gap-3 p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs text-muted-foreground">
                  #{index + 1}
                </span>
                <div className="flex items-center gap-1">
                  <Button
                    type="button"
                    size="icon-sm"
                    variant="ghost"
                    disabled={index === 0}
                    aria-label="上移"
                    onClick={() => {
                      const copy = [...value]
                      ;[copy[index - 1], copy[index]] = [
                        copy[index],
                        copy[index - 1],
                      ]
                      onChange(path, copy)
                    }}
                  >
                    <ArrowUpIcon />
                  </Button>
                  <Button
                    type="button"
                    size="icon-sm"
                    variant="ghost"
                    disabled={index === value.length - 1}
                    aria-label="下移"
                    onClick={() => {
                      const copy = [...value]
                      ;[copy[index], copy[index + 1]] = [
                        copy[index + 1],
                        copy[index],
                      ]
                      onChange(path, copy)
                    }}
                  >
                    <ArrowDownIcon />
                  </Button>
                  <Button
                    type="button"
                    size="icon-sm"
                    variant="ghost"
                    aria-label="删除"
                    onClick={() =>
                      onChange(
                        path,
                        value.filter((_, itemIndex) => itemIndex !== index)
                      )
                    }
                  >
                    <Trash2Icon />
                  </Button>
                </div>
              </div>
              <ConfigValueEditor
                fieldKey={String(index)}
                onChange={onChange}
                path={[...path, index]}
                sectionKey={sectionKey}
                value={entry.value}
              />
            </div>
          )}
        />
      )}
    </div>
  )
}

function SettingsDisclosure({
  children,
  count,
  defaultOpen,
  label,
}: {
  children: React.ReactNode
  count?: string
  defaultOpen?: boolean
  label: string
}) {
  const [open, setOpen] = React.useState(Boolean(defaultOpen))

  return (
    <details
      open={open}
      onToggle={(event) => setOpen(event.currentTarget.open)}
      className="group rounded-xl border border-line bg-muted/10"
    >
      <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-3 outline-none select-none focus-visible:ring-2 focus-visible:ring-ring/50 [&::-webkit-details-marker]:hidden">
        <ChevronRightIcon
          className={cn(
            "size-4 shrink-0 text-muted-foreground transition-transform",
            open && "rotate-90"
          )}
        />
        <span className="min-w-0 flex-1 text-sm font-medium">{label}</span>
        {count && (
          <span className="shrink-0 font-mono text-[0.6875rem] text-muted-foreground">
            {count}
          </span>
        )}
      </summary>
      <div className="border-t border-line p-4">{children}</div>
    </details>
  )
}

function ConfigValueEditor({
  fieldKey,
  onChange,
  path,
  sectionKey,
  value,
}: {
  fieldKey: string
  onChange: (path: Array<string | number>, value: ConfigValue) => void
  path: Array<string | number>
  sectionKey: SectionKey
  value: ConfigValue
}) {
  if (Array.isArray(value)) {
    return (
      <ConfigArrayEditor
        fieldKey={fieldKey}
        onChange={onChange}
        path={path}
        sectionKey={sectionKey}
        value={value}
      />
    )
  }

  if (isRecord(value)) {
    return (
      <div className="grid gap-4 md:grid-cols-2">
        {Object.entries(value).map(([key, item]) => {
          const nested = Array.isArray(item) || isRecord(item)
          const fullWidth =
            MULTILINE_KEYS.has(key) || Array.isArray(item) || isRecord(item)

          return (
            <div
              key={key}
              className={cn("min-w-0", fullWidth ? "md:col-span-2" : undefined)}
            >
              {nested ? (
                <SettingsDisclosure
                  label={fieldLabel(key)}
                  count={Array.isArray(item) ? `${item.length} 项` : undefined}
                  defaultOpen={isRecord(item)}
                >
                  <ConfigValueEditor
                    fieldKey={key}
                    onChange={onChange}
                    path={[...path, key]}
                    sectionKey={sectionKey}
                    value={item}
                  />
                </SettingsDisclosure>
              ) : (
                <ConfigValueEditor
                  fieldKey={key}
                  onChange={onChange}
                  path={[...path, key]}
                  sectionKey={sectionKey}
                  value={item}
                />
              )}
            </div>
          )
        })}
      </div>
    )
  }

  return (
    <ConfigPrimitive
      fieldKey={fieldKey}
      value={value}
      options={getFieldOptions(sectionKey, path, fieldKey)}
      onChange={(next) => onChange(path, next)}
    />
  )
}

function SectionNavigation({
  activeKey,
  dirtySections,
  onChange,
}: {
  activeKey: SectionKey
  dirtySections: Set<SectionKey>
  onChange: (key: SectionKey) => void
}) {
  const sectionByKey = React.useMemo(
    () => new Map(SECTIONS.map((section) => [section.key, section])),
    []
  )

  const renderItem = (key: SectionKey, compact = false) => {
    const section = sectionByKey.get(key)
    const meta = SECTION_META[key]
    if (!section) return null

    const Icon = meta.icon
    const active = key === activeKey
    const dirty = dirtySections.has(key)

    return (
      <button
        key={key}
        type="button"
        aria-pressed={active}
        onClick={() => onChange(key)}
        className={cn(
          "group flex shrink-0 items-center gap-3 rounded-xl border text-left transition-[background-color,border-color,color,box-shadow] outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
          compact ? "min-w-40 px-3 py-2.5" : "w-full px-3 py-2.5",
          active
            ? "border-foreground/15 bg-accent text-foreground shadow-xs"
            : "border-transparent text-muted-foreground hover:bg-muted/60 hover:text-foreground"
        )}
      >
        <span
          className={cn(
            "flex size-8 shrink-0 items-center justify-center rounded-lg border transition-colors",
            active
              ? "border-foreground/10 bg-background text-foreground"
              : "border-line bg-background/60 text-muted-foreground group-hover:text-foreground"
          )}
        >
          <Icon className="size-4" aria-hidden />
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="flex items-center gap-2 text-sm font-medium">
            {section.title}
            {dirty && (
              <span
                className="size-1.5 shrink-0 rounded-full bg-info"
                title="有未保存修改"
              />
            )}
          </span>
          {!compact && (
            <span className="truncate text-xs text-muted-foreground">
              {meta.description}
            </span>
          )}
        </span>
        {!compact && (
          <ChevronRightIcon
            className={cn(
              "size-3.5 shrink-0 text-muted-foreground/60 transition-transform",
              active && "translate-x-0.5 text-foreground"
            )}
            aria-hidden
          />
        )}
      </button>
    )
  }

  return (
    <>
      <div className="-mx-4 overflow-x-auto px-4 pb-1 lg:hidden">
        <div className="flex w-max gap-2">
          {SECTION_GROUPS.flatMap((group) => group.keys).map((key) =>
            renderItem(key, true)
          )}
        </div>
      </div>

      <aside className="hidden lg:block">
        <div className="sticky top-[calc(var(--header-height)+1.5rem)] flex flex-col gap-5 rounded-2xl border border-line bg-muted/10 p-3">
          <div className="flex items-center justify-between gap-3 px-1 pt-1">
            <div>
              <p className="text-sm font-medium">配置分区</p>
              <p className="text-xs text-muted-foreground">
                {SECTIONS.length} 个分区
                {dirtySections.size > 0
                  ? ` · ${dirtySections.size} 个未保存`
                  : " · 已同步"}
              </p>
            </div>
            <span
              className={cn(
                "size-2 rounded-full",
                dirtySections.size > 0 ? "bg-info" : "bg-success"
              )}
              aria-hidden
            />
          </div>

          <nav className="flex flex-col gap-4" aria-label="站点配置分区">
            {SECTION_GROUPS.map((group) => (
              <div key={group.label} className="flex flex-col gap-1">
                <p className="px-2 font-mono text-[0.625rem] font-medium tracking-[0.16em] text-muted-foreground uppercase">
                  {group.label}
                </p>
                {group.keys.map((key) => renderItem(key))}
              </div>
            ))}
          </nav>
        </div>
      </aside>
    </>
  )
}

function createSectionValues(initial: Record<string, unknown>) {
  return Object.fromEntries(
    SECTIONS.map((section) => [
      section.key,
      mergeDefaults(section.defaultValue, initial[section.key]),
    ])
  ) as Record<SectionKey, ConfigValue>
}

export function SiteConfigForm({
  initial,
}: {
  initial: Record<string, unknown>
}) {
  const t = useTranslations("admin")
  const [values, setValues] = React.useState<Record<SectionKey, ConfigValue>>(
    () => createSectionValues(initial)
  )
  const [savedValues, setSavedValues] = React.useState<
    Record<SectionKey, ConfigValue>
  >(() => createSectionValues(initial))
  const [activeKey, setActiveKey] = React.useState<SectionKey>(
    SECTIONS[0]?.key ?? "appearance"
  )
  const [isPending, startTransition] = React.useTransition()
  const activeSection =
    SECTIONS.find((section) => section.key === activeKey) ?? SECTIONS[0]!
  const activeMeta = SECTION_META[activeKey]
  const dirtySections = React.useMemo(
    () =>
      new Set(
        SECTIONS.filter(
          (section) =>
            JSON.stringify(values[section.key]) !==
            JSON.stringify(savedValues[section.key])
        ).map((section) => section.key)
      ),
    [savedValues, values]
  )
  const activeDirty = dirtySections.has(activeKey)

  const update = React.useCallback(
    (
      sectionKey: SectionKey,
      path: Array<string | number>,
      next: ConfigValue
    ) => {
      setValues((current) => ({
        ...current,
        [sectionKey]: updateAtPath(current[sectionKey], path, next),
      }))
    },
    []
  )

  const save = (section: Section) => {
    startTransition(async () => {
      const result = await saveSiteConfigAction(
        section.key,
        JSON.stringify(values[section.key])
      )
      if (result.ok) {
        setSavedValues((current) => ({
          ...current,
          [section.key]: clone(values[section.key]),
        }))
        toast.add({ type: "success", title: t("common.saved") })
      } else {
        toast.add({ type: "error", title: result.error })
      }
    })
  }

  const resetActive = () => {
    setValues((current) => ({
      ...current,
      [activeKey]: clone(savedValues[activeKey]),
    }))
  }

  const ActiveIcon = activeMeta.icon

  return (
    <div className="grid gap-5 lg:grid-cols-[16rem_minmax(0,1fr)] lg:items-start">
      <SectionNavigation
        activeKey={activeKey}
        dirtySections={dirtySections}
        onChange={setActiveKey}
      />

      <section className="min-w-0 rounded-2xl border border-line bg-background">
        <header className="sticky top-[calc(var(--header-height)+0.5rem)] z-20 flex flex-col gap-4 rounded-t-2xl border-b border-line bg-background/95 p-4 backdrop-blur-md sm:flex-row sm:items-center sm:justify-between md:p-5">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-line bg-muted/30">
              <ActiveIcon className="size-5" aria-hidden />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-heading text-lg font-medium tracking-tight">
                  {activeSection.title}
                </h2>
                <span
                  className={cn(
                    "rounded-full border px-2 py-0.5 font-mono text-[0.625rem] font-medium tracking-wider uppercase",
                    activeDirty
                      ? "border-info/30 bg-info/10 text-info"
                      : "border-line bg-muted/40 text-muted-foreground"
                  )}
                >
                  {activeDirty ? "未保存" : "已同步"}
                </span>
              </div>
              <p className="mt-0.5 line-clamp-2 text-sm text-muted-foreground">
                {activeSection.description}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={!activeDirty || isPending}
              onClick={resetActive}
            >
              <RotateCcwIcon />
              <span className="hidden sm:inline">重置</span>
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={!activeDirty || isPending}
              onClick={() => save(activeSection)}
            >
              {isPending ? (
                <Loader2Icon className="animate-spin" />
              ) : (
                <SaveIcon />
              )}
              保存
            </Button>
          </div>
        </header>

        <div className="p-4 md:p-5">
          <ConfigValueEditor
            fieldKey={activeSection.key}
            onChange={(path, value) => update(activeSection.key, path, value)}
            path={[]}
            sectionKey={activeSection.key}
            value={values[activeSection.key]}
          />
        </div>
      </section>
    </div>
  )
}
