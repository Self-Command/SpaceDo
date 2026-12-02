"use client"

import * as React from "react"
import {
  ArrowDownIcon,
  ArrowUpIcon,
  PlusIcon,
  SaveIcon,
  Trash2Icon,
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

import { FormSection } from "../components/form/form-layout"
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
  mediaThumbnail: "媒体库缩略图",
  mono: "代码字体",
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
  title: "标题",
  titleEn: "英文标题",
  titleZh: "中文标题",
  typography: "字体系统",
  craft: "Craft 图片与视频",
  valueEn: "英文内容",
  valueZh: "中文内容",
  value: "数值",
  visible: "显示",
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
        {Object.entries(value).map(([key, item]) => (
          <div
            key={key}
            className={MULTILINE_KEYS.has(key) ? "md:col-span-2" : undefined}
          >
            <ConfigValueEditor
              fieldKey={key}
              onChange={onChange}
              path={[...path, key]}
              sectionKey={sectionKey}
              value={item}
            />
          </div>
        ))}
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

export function SiteConfigForm({
  initial,
}: {
  initial: Record<string, unknown>
}) {
  const t = useTranslations("admin")
  const [values, setValues] = React.useState<Record<SectionKey, ConfigValue>>(
    () =>
      Object.fromEntries(
        SECTIONS.map((section) => [
          section.key,
          mergeDefaults(section.defaultValue, initial[section.key]),
        ])
      ) as Record<SectionKey, ConfigValue>
  )
  const [isPending, startTransition] = React.useTransition()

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
        toast.add({ type: "success", title: t("common.saved") })
      } else {
        toast.add({ type: "error", title: result.error })
      }
    })
  }

  return (
    <div className="flex flex-col gap-5">
      {SECTIONS.map((section) => (
        <FormSection
          key={section.key}
          title={section.title}
          description={section.description}
        >
          <ConfigValueEditor
            fieldKey={section.key}
            onChange={(path, value) => update(section.key, path, value)}
            path={[]}
            sectionKey={section.key}
            value={values[section.key]}
          />
          <div className="flex justify-end">
            <Button
              type="button"
              disabled={isPending}
              onClick={() => save(section)}
            >
              <SaveIcon />
              {t("common.save")}
            </Button>
          </div>
        </FormSection>
      ))}
    </div>
  )
}
