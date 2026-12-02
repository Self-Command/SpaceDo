"use client"

import { useState, useTransition } from "react"
import {
  ArrowDownIcon,
  ArrowUpIcon,
  PlusIcon,
  SparklesIcon,
} from "lucide-react"

import { imageFitStyle } from "@/config/image-fit"
import { CUSTOM_REGISTRY_CODE_TEMPLATE } from "@/config/registry-code"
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
import { MediaField } from "@/features/media/components/media-field"
import type { MediaItem } from "@/features/media/types"

import { AdminPageHeader } from "../components/admin-page"
import { ConfirmDelete } from "../components/form/confirm-delete"
import {
  deleteCraftAction,
  deleteRegistryOverrideAction,
  deleteSponsorAction,
  deleteTestimonialAction,
  deleteTimelineAction,
  reorderCraftAction,
  reorderRegistryOverridesAction,
  reorderSponsorsAction,
  reorderTestimonialsAction,
  reorderTimelineAction,
  saveCraftAction,
  saveRegistryOverrideAction,
  saveSponsorAction,
  saveTestimonialAction,
  saveTimelineAction,
} from "./actions"
import type {
  CraftAdminRow,
  RegistryCatalogAdminRow,
  RegistryOverrideAdminRow,
  SponsorAdminRow,
  TestimonialAdminRow,
  TimelineAdminRow,
} from "./queries"
import { RegistryCodeEditor } from "./registry-code-editor"
import {
  craftSchema,
  registryOverrideSchema,
  sponsorSchema,
  testimonialSchema,
  timelineSchema,
  type CraftInput,
  type RegistryOverrideInput,
  type SponsorInput,
  type TestimonialInput,
  type TimelineInput,
} from "./schema"

type Tab = "testimonials" | "timeline" | "sponsors" | "craft" | "registry"

const TABS: Array<{ id: Tab; label: string }> = [
  { id: "testimonials", label: "推荐语" },
  { id: "timeline", label: "时间线" },
  { id: "sponsors", label: "赞助" },
  { id: "craft", label: "Craft 作品流" },
  { id: "registry", label: "Blocks / Components" },
]

const emptyTestimonial = (): TestimonialInput => ({
  locale: "zh",
  authorName: "",
  authorTagline: "",
  authorUrl: "",
  quote: "",
  date: new Date().toISOString().slice(0, 10),
  avatarMediaId: null,
  isVerified: false,
  isFeatured: false,
  enabled: true,
})

const emptyTimeline = (): TimelineInput => ({
  locale: "zh",
  year: new Date().getFullYear(),
  content: "",
  imageMediaId: null,
  enabled: true,
})

const emptySponsor = (): SponsorInput => ({
  kind: "organization",
  name: "",
  url: "",
  tier: "silver",
  logoSlug: null,
  logoMediaId: null,
  githubUsername: "",
  enabled: true,
})

const emptyCraft = (): CraftInput => ({
  locale: "zh",
  description: "",
  mediaKind: "image",
  mediaUrl: "",
  posterUrl: "",
  alt: "",
  width: 0,
  height: 0,
  publishedAt: "",
  registryHref: "",
  xPostUrl: "",
  pickedByBestDesignsOnX: false,
  enabled: true,
})

const emptyRegistry = (): RegistryOverrideInput => ({
  kind: "component",
  name: "",
  locale: "zh",
  title: "",
  description: "",
  sourceCode: CUSTOM_REGISTRY_CODE_TEMPLATE,
  category: "",
  href: "",
  previewMediaId: null,
  enabled: true,
})

function moveItem<T>(items: T[], index: number, direction: -1 | 1) {
  const target = index + direction
  if (target < 0 || target >= items.length) return null
  const next = [...items]
  ;[next[index], next[target]] = [next[target], next[index]]
  return next
}

function LocaleSelect({
  value,
  onChange,
  id,
}: {
  value: "zh" | "en"
  onChange: (value: "zh" | "en") => void
  id: string
}) {
  return (
    <Select
      value={value}
      onValueChange={(next) => onChange(next as "zh" | "en")}
    >
      <SelectTrigger id={id}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="zh">中文</SelectItem>
        <SelectItem value="en">English</SelectItem>
      </SelectContent>
    </Select>
  )
}

function SwitchField({
  label,
  checked,
  onChange,
}: {
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
}) {
  return (
    <Field
      orientation="horizontal"
      className="rounded-lg border border-line p-3"
    >
      <FieldContent>
        <FieldLabel>{label}</FieldLabel>
      </FieldContent>
      <Switch checked={checked} onCheckedChange={onChange} />
    </Field>
  )
}

function RowActions({
  index,
  length,
  onMove,
  onDelete,
}: {
  index: number
  length: number
  onMove: (direction: -1 | 1) => void
  onDelete: () => void
}) {
  return (
    <div className="flex items-center gap-1">
      <Button
        type="button"
        size="icon-sm"
        variant="ghost"
        disabled={index === 0}
        onClick={() => onMove(-1)}
        aria-label="上移"
      >
        <ArrowUpIcon />
      </Button>
      <Button
        type="button"
        size="icon-sm"
        variant="ghost"
        disabled={index === length - 1}
        onClick={() => onMove(1)}
        aria-label="下移"
      >
        <ArrowDownIcon />
      </Button>
      <ConfirmDelete
        iconOnly
        title="删除这项内容？"
        description="该操作无法撤销。"
        onConfirm={onDelete}
      />
    </div>
  )
}

function SectionShell({
  children,
  title,
  description,
  onCreate,
}: {
  children: React.ReactNode
  title: string
  description: string
  onCreate: () => void
}) {
  return (
    <section className="rounded-xl border border-line p-4">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-medium">{title}</h2>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={onCreate}>
          <PlusIcon />
          新增
        </Button>
      </div>
      {children}
    </section>
  )
}

export function MarketingManager({
  testimonials,
  timeline,
  sponsors,
  crafts,
  registry,
  registryCatalog,
}: {
  testimonials: TestimonialAdminRow[]
  timeline: TimelineAdminRow[]
  sponsors: SponsorAdminRow[]
  crafts: CraftAdminRow[]
  registry: RegistryOverrideAdminRow[]
  registryCatalog: RegistryCatalogAdminRow[]
}) {
  const [tab, setTab] = useState<Tab>("testimonials")

  return (
    <>
      <AdminPageHeader
        title="营销内容"
        description="管理推荐语、时间线、赞助、Craft、Blocks 和 Components 的显示元数据。"
      />
      <div className="flex flex-wrap gap-1 rounded-xl border border-line p-1">
        {TABS.map((item) => (
          <Button
            key={item.id}
            type="button"
            size="sm"
            variant={tab === item.id ? "secondary" : "ghost"}
            onClick={() => setTab(item.id)}
          >
            {item.label}
          </Button>
        ))}
      </div>

      {tab === "testimonials" && <TestimonialsSection rows={testimonials} />}
      {tab === "timeline" && <TimelineSection rows={timeline} />}
      {tab === "sponsors" && <SponsorsSection rows={sponsors} />}
      {tab === "craft" && <CraftSection rows={crafts} />}
      {tab === "registry" && (
        <RegistrySection catalog={registryCatalog} rows={registry} />
      )}
    </>
  )
}

function TestimonialsSection({ rows }: { rows: TestimonialAdminRow[] }) {
  const [draft, setDraft] = useState<TestimonialInput>(emptyTestimonial)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [avatar, setAvatar] = useState<MediaItem | null>(null)
  const [isPending, startTransition] = useTransition()

  const startCreate = () => {
    setEditingId(null)
    setDraft(emptyTestimonial())
    setAvatar(null)
  }

  const startEdit = (row: TestimonialAdminRow) => {
    setEditingId(row.id)
    setDraft({
      locale: row.locale as "zh" | "en",
      authorName: row.authorName,
      authorTagline: row.authorTagline,
      authorUrl: row.authorUrl,
      quote: row.quote,
      date: row.date,
      avatarMediaId: row.avatarMediaId,
      isVerified: row.isVerified,
      isFeatured: row.isFeatured,
      enabled: row.enabled,
    })
    setAvatar(row.avatar)
  }

  const save = () => {
    const next = testimonialSchema.safeParse({
      ...draft,
      avatarMediaId: avatar?.id ?? null,
    })
    if (!next.success) {
      toast.add({ type: "error", title: "请检查必填字段" })
      return
    }
    startTransition(async () => {
      const result = await saveTestimonialAction(editingId, next.data)
      if (!result.ok) {
        toast.add({ type: "error", title: "保存失败" })
        return
      }
      toast.add({ type: "success", title: "推荐语已保存" })
      window.location.reload()
    })
  }

  const move = (index: number, direction: -1 | 1) => {
    const next = moveItem(rows, index, direction)
    if (!next) return
    startTransition(async () => {
      await reorderTestimonialsAction(next.map((row) => row.id))
      window.location.reload()
    })
  }

  return (
    <SectionShell
      title="推荐语"
      description="双语推荐语、作者信息、头像和显示状态。"
      onCreate={startCreate}
    >
      <div className="mb-5 flex flex-col gap-3">
        {rows.map((row, index) => (
          <div
            key={row.id}
            className="flex items-center gap-3 rounded-lg border border-line p-3"
          >
            <MediaThumb item={row.avatar} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">
                {row.authorName || "未命名作者"}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {row.locale} · {row.enabled ? "显示" : "隐藏"} · {row.quote}
              </p>
            </div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => startEdit(row)}
            >
              编辑
            </Button>
            <RowActions
              index={index}
              length={rows.length}
              onMove={(direction) => move(index, direction)}
              onDelete={() => {
                startTransition(async () => {
                  await deleteTestimonialAction(row.id)
                  window.location.reload()
                })
              }}
            />
          </div>
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Field>
          <FieldLabel>语言</FieldLabel>
          <LocaleSelect
            id="testimonial-locale"
            value={draft.locale}
            onChange={(locale) => setDraft({ ...draft, locale })}
          />
        </Field>
        <Field>
          <FieldLabel>作者</FieldLabel>
          <Input
            value={draft.authorName}
            onChange={(e) => setDraft({ ...draft, authorName: e.target.value })}
            placeholder="姓名"
          />
        </Field>
        <Field>
          <FieldLabel>身份/公司</FieldLabel>
          <Input
            value={draft.authorTagline}
            onChange={(e) =>
              setDraft({ ...draft, authorTagline: e.target.value })
            }
          />
        </Field>
        <Field>
          <FieldLabel>作者链接</FieldLabel>
          <Input
            value={draft.authorUrl}
            onChange={(e) => setDraft({ ...draft, authorUrl: e.target.value })}
            placeholder="https://"
          />
        </Field>
        <Field className="md:col-span-2">
          <FieldLabel>推荐语</FieldLabel>
          <Textarea
            value={draft.quote}
            onChange={(e) => setDraft({ ...draft, quote: e.target.value })}
            rows={4}
          />
        </Field>
        <Field>
          <FieldLabel>日期</FieldLabel>
          <Input
            type="date"
            value={draft.date}
            onChange={(e) => setDraft({ ...draft, date: e.target.value })}
          />
        </Field>
        <Field>
          <FieldLabel>头像</FieldLabel>
          <MediaField
            value={avatar}
            onChange={(media) => {
              setAvatar(media)
              setDraft({ ...draft, avatarMediaId: media?.id ?? null })
            }}
          />
        </Field>
        <SwitchField
          label="已验证"
          checked={draft.isVerified}
          onChange={(isVerified) => setDraft({ ...draft, isVerified })}
        />
        <SwitchField
          label="精选"
          checked={draft.isFeatured}
          onChange={(isFeatured) => setDraft({ ...draft, isFeatured })}
        />
        <SwitchField
          label="显示"
          checked={draft.enabled}
          onChange={(enabled) => setDraft({ ...draft, enabled })}
        />
        <div className="flex items-end gap-2 md:col-span-2">
          <Button type="button" disabled={isPending} onClick={save}>
            {editingId ? "保存修改" : "添加推荐语"}
          </Button>
          {editingId && (
            <Button type="button" variant="ghost" onClick={startCreate}>
              取消编辑
            </Button>
          )}
        </div>
      </div>
    </SectionShell>
  )
}

function TimelineSection({ rows }: { rows: TimelineAdminRow[] }) {
  const [draft, setDraft] = useState<TimelineInput>(emptyTimeline)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [image, setImage] = useState<MediaItem | null>(null)
  const [isPending, startTransition] = useTransition()

  const startCreate = () => {
    setEditingId(null)
    setDraft(emptyTimeline())
    setImage(null)
  }
  const startEdit = (row: TimelineAdminRow) => {
    setEditingId(row.id)
    setDraft({
      locale: row.locale as "zh" | "en",
      year: row.year,
      content: row.content,
      imageMediaId: row.imageMediaId,
      enabled: row.enabled,
    })
    setImage(row.image)
  }
  const save = () => {
    const next = timelineSchema.safeParse({
      ...draft,
      imageMediaId: image?.id ?? null,
    })
    if (!next.success) {
      toast.add({ type: "error", title: "请检查年份" })
      return
    }
    startTransition(async () => {
      const result = await saveTimelineAction(editingId, next.data)
      if (!result.ok) {
        toast.add({ type: "error", title: "保存失败" })
        return
      }
      toast.add({ type: "success", title: "时间线已保存" })
      window.location.reload()
    })
  }
  const move = (index: number, direction: -1 | 1) => {
    const next = moveItem(rows, index, direction)
    if (!next) return
    startTransition(async () => {
      await reorderTimelineAction(next.map((row) => row.id))
      window.location.reload()
    })
  }

  return (
    <SectionShell
      title="时间线"
      description="年份、双语描述、图片和显示状态。"
      onCreate={startCreate}
    >
      <div className="mb-5 flex flex-col gap-3">
        {rows.map((row, index) => (
          <div
            key={row.id}
            className="flex items-center gap-3 rounded-lg border border-line p-3"
          >
            <MediaThumb item={row.image} />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">{row.year}</p>
              <p className="truncate text-xs text-muted-foreground">
                {row.locale} · {row.content}
              </p>
            </div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => startEdit(row)}
            >
              编辑
            </Button>
            <RowActions
              index={index}
              length={rows.length}
              onMove={(direction) => move(index, direction)}
              onDelete={() => {
                startTransition(async () => {
                  await deleteTimelineAction(row.id)
                  window.location.reload()
                })
              }}
            />
          </div>
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Field>
          <FieldLabel>语言</FieldLabel>
          <LocaleSelect
            id="timeline-locale"
            value={draft.locale}
            onChange={(locale) => setDraft({ ...draft, locale })}
          />
        </Field>
        <Field>
          <FieldLabel>年份</FieldLabel>
          <Input
            type="number"
            value={draft.year}
            onChange={(e) =>
              setDraft({ ...draft, year: Number(e.target.value) })
            }
          />
        </Field>
        <Field className="md:col-span-2">
          <FieldLabel>内容</FieldLabel>
          <Textarea
            value={draft.content}
            onChange={(e) => setDraft({ ...draft, content: e.target.value })}
            rows={4}
          />
        </Field>
        <Field>
          <FieldLabel>图片</FieldLabel>
          <MediaField
            value={image}
            onChange={(media) => {
              setImage(media)
              setDraft({ ...draft, imageMediaId: media?.id ?? null })
            }}
          />
        </Field>
        <SwitchField
          label="显示"
          checked={draft.enabled}
          onChange={(enabled) => setDraft({ ...draft, enabled })}
        />
        <div className="flex items-end gap-2 md:col-span-2">
          <Button type="button" disabled={isPending} onClick={save}>
            {editingId ? "保存修改" : "添加时间线"}
          </Button>
          {editingId && (
            <Button type="button" variant="ghost" onClick={startCreate}>
              取消编辑
            </Button>
          )}
        </div>
      </div>
    </SectionShell>
  )
}

function SponsorsSection({ rows }: { rows: SponsorAdminRow[] }) {
  const [draft, setDraft] = useState<SponsorInput>(emptySponsor)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [logo, setLogo] = useState<MediaItem | null>(null)
  const [isPending, startTransition] = useTransition()

  const startCreate = () => {
    setEditingId(null)
    setDraft(emptySponsor())
    setLogo(null)
  }
  const startEdit = (row: SponsorAdminRow) => {
    setEditingId(row.id)
    setDraft({
      kind: row.kind as "organization" | "individual",
      name: row.name,
      url: row.url,
      tier: row.tier as SponsorInput["tier"],
      logoSlug: row.logoSlug,
      logoMediaId: row.logoMediaId,
      githubUsername: row.githubUsername,
      enabled: row.enabled,
    })
    setLogo(row.logo)
  }
  const save = () => {
    const next = sponsorSchema.safeParse({
      ...draft,
      logoMediaId: logo?.id ?? null,
    })
    if (!next.success) {
      toast.add({ type: "error", title: "请检查名称" })
      return
    }
    startTransition(async () => {
      const result = await saveSponsorAction(editingId, next.data)
      if (!result.ok) {
        toast.add({ type: "error", title: "保存失败" })
        return
      }
      toast.add({ type: "success", title: "赞助信息已保存" })
      window.location.reload()
    })
  }
  const move = (index: number, direction: -1 | 1) => {
    const next = moveItem(rows, index, direction)
    if (!next) return
    startTransition(async () => {
      await reorderSponsorsAction(next.map((row) => row.id))
      window.location.reload()
    })
  }

  return (
    <SectionShell
      title="赞助"
      description="组织赞助、个人赞助、等级、Logo、链接和显示状态。"
      onCreate={startCreate}
    >
      <div className="mb-5 flex flex-col gap-3">
        {rows.map((row, index) => (
          <div
            key={row.id}
            className="flex items-center gap-3 rounded-lg border border-line p-3"
          >
            <MediaThumb item={row.logo} />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">{row.name}</p>
              <p className="truncate text-xs text-muted-foreground">
                {row.kind} · {row.tier} · {row.enabled ? "显示" : "隐藏"}
              </p>
            </div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => startEdit(row)}
            >
              编辑
            </Button>
            <RowActions
              index={index}
              length={rows.length}
              onMove={(direction) => move(index, direction)}
              onDelete={() => {
                startTransition(async () => {
                  await deleteSponsorAction(row.id)
                  window.location.reload()
                })
              }}
            />
          </div>
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Field>
          <FieldLabel>类型</FieldLabel>
          <Select
            value={draft.kind}
            onValueChange={(kind) =>
              setDraft({ ...draft, kind: kind as SponsorInput["kind"] })
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="organization">组织</SelectItem>
              <SelectItem value="individual">个人</SelectItem>
            </SelectContent>
          </Select>
        </Field>
        <Field>
          <FieldLabel>名称</FieldLabel>
          <Input
            value={draft.name}
            onChange={(e) => setDraft({ ...draft, name: e.target.value })}
          />
        </Field>
        <Field>
          <FieldLabel>链接</FieldLabel>
          <Input
            value={draft.url}
            onChange={(e) => setDraft({ ...draft, url: e.target.value })}
            placeholder="https://"
          />
        </Field>
        <Field>
          <FieldLabel>等级</FieldLabel>
          <Select
            value={draft.tier}
            onValueChange={(tier) =>
              setDraft({ ...draft, tier: tier as SponsorInput["tier"] })
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="platinum">Platinum</SelectItem>
              <SelectItem value="gold">Gold</SelectItem>
              <SelectItem value="silver">Silver</SelectItem>
              <SelectItem value="osp">Open Source Program</SelectItem>
            </SelectContent>
          </Select>
        </Field>
        <Field>
          <FieldLabel>Simple Icons slug</FieldLabel>
          <Input
            value={draft.logoSlug ?? ""}
            onChange={(e) =>
              setDraft({ ...draft, logoSlug: e.target.value || null })
            }
          />
        </Field>
        <Field>
          <FieldLabel>GitHub 用户名</FieldLabel>
          <Input
            value={draft.githubUsername}
            onChange={(e) =>
              setDraft({ ...draft, githubUsername: e.target.value })
            }
          />
        </Field>
        <Field>
          <FieldLabel>Logo</FieldLabel>
          <MediaField
            value={logo}
            onChange={(media) => {
              setLogo(media)
              setDraft({ ...draft, logoMediaId: media?.id ?? null })
            }}
          />
        </Field>
        <SwitchField
          label="显示"
          checked={draft.enabled}
          onChange={(enabled) => setDraft({ ...draft, enabled })}
        />
        <div className="flex items-end gap-2 md:col-span-2">
          <Button type="button" disabled={isPending} onClick={save}>
            {editingId ? "保存修改" : "添加赞助"}
          </Button>
          {editingId && (
            <Button type="button" variant="ghost" onClick={startCreate}>
              取消编辑
            </Button>
          )}
        </div>
      </div>
    </SectionShell>
  )
}

function CraftSection({ rows }: { rows: CraftAdminRow[] }) {
  const [draft, setDraft] = useState<CraftInput>(emptyCraft)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const startCreate = () => {
    setEditingId(null)
    setDraft(emptyCraft())
  }
  const startEdit = (row: CraftAdminRow) => {
    setEditingId(row.id)
    setDraft({
      locale: row.locale as "zh" | "en",
      description: row.description,
      mediaKind: row.mediaKind as CraftInput["mediaKind"],
      mediaUrl: row.mediaUrl,
      posterUrl: row.posterUrl,
      alt: row.alt,
      width: row.width,
      height: row.height,
      publishedAt: row.publishedAt,
      registryHref: row.registryHref,
      xPostUrl: row.xPostUrl,
      pickedByBestDesignsOnX: row.pickedByBestDesignsOnX,
      enabled: row.enabled,
    })
  }
  const save = () => {
    const next = craftSchema.safeParse(draft)
    if (!next.success) {
      toast.add({ type: "error", title: "请检查描述和媒体" })
      return
    }
    startTransition(async () => {
      const result = await saveCraftAction(editingId, next.data)
      if (!result.ok) {
        toast.add({ type: "error", title: "保存失败" })
        return
      }
      toast.add({ type: "success", title: "Craft 已保存" })
      window.location.reload()
    })
  }
  const move = (index: number, direction: -1 | 1) => {
    const next = moveItem(rows, index, direction)
    if (!next) return
    startTransition(async () => {
      await reorderCraftAction(next.map((row) => row.id))
      window.location.reload()
    })
  }
  return (
    <SectionShell
      title="Craft 作品流"
      description="图片/视频 URL、描述、发布日期和发布状态。"
      onCreate={startCreate}
    >
      <div className="mb-5 flex flex-col gap-3">
        {rows.map((row, index) => (
          <div
            key={row.id}
            className="flex items-center gap-3 rounded-lg border border-line p-3"
          >
            <SparklesIcon className="size-5 text-muted-foreground" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{row.description}</p>
              <p className="truncate text-xs text-muted-foreground">
                {row.locale} · {row.mediaKind} · {row.publishedAt}
              </p>
            </div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => startEdit(row)}
            >
              编辑
            </Button>
            <RowActions
              index={index}
              length={rows.length}
              onMove={(direction) => move(index, direction)}
              onDelete={() => {
                startTransition(async () => {
                  await deleteCraftAction(row.id)
                  window.location.reload()
                })
              }}
            />
          </div>
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Field>
          <FieldLabel>语言</FieldLabel>
          <LocaleSelect
            id="craft-locale"
            value={draft.locale}
            onChange={(locale) => setDraft({ ...draft, locale })}
          />
        </Field>
        <Field>
          <FieldLabel>媒体类型</FieldLabel>
          <Select
            value={draft.mediaKind}
            onValueChange={(mediaKind) =>
              setDraft({
                ...draft,
                mediaKind: mediaKind as CraftInput["mediaKind"],
              })
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="image">图片</SelectItem>
              <SelectItem value="video">视频</SelectItem>
              <SelectItem value="gallery">图集</SelectItem>
            </SelectContent>
          </Select>
        </Field>
        <Field className="md:col-span-2">
          <FieldLabel>描述</FieldLabel>
          <Textarea
            value={draft.description}
            onChange={(e) =>
              setDraft({ ...draft, description: e.target.value })
            }
            rows={3}
          />
        </Field>
        <Field>
          <FieldLabel>媒体 URL</FieldLabel>
          <Input
            value={draft.mediaUrl}
            onChange={(e) => setDraft({ ...draft, mediaUrl: e.target.value })}
            placeholder="https://"
          />
        </Field>
        <Field>
          <FieldLabel>视频封面 URL</FieldLabel>
          <Input
            value={draft.posterUrl}
            onChange={(e) => setDraft({ ...draft, posterUrl: e.target.value })}
          />
        </Field>
        <Field>
          <FieldLabel>Alt 文本</FieldLabel>
          <Input
            value={draft.alt}
            onChange={(e) => setDraft({ ...draft, alt: e.target.value })}
          />
        </Field>
        <Field>
          <FieldLabel>发布日期</FieldLabel>
          <Input
            type="date"
            value={draft.publishedAt}
            onChange={(e) =>
              setDraft({ ...draft, publishedAt: e.target.value })
            }
          />
        </Field>
        <Field>
          <FieldLabel>宽 / 高</FieldLabel>
          <div className="flex gap-2">
            <Input
              type="number"
              value={draft.width}
              onChange={(e) =>
                setDraft({ ...draft, width: Number(e.target.value) })
              }
            />
            <Input
              type="number"
              value={draft.height}
              onChange={(e) =>
                setDraft({ ...draft, height: Number(e.target.value) })
              }
            />
          </div>
        </Field>
        <Field>
          <FieldLabel>Registry 链接</FieldLabel>
          <Input
            value={draft.registryHref}
            onChange={(e) =>
              setDraft({ ...draft, registryHref: e.target.value })
            }
          />
        </Field>
        <Field>
          <FieldLabel>X 帖子链接</FieldLabel>
          <Input
            value={draft.xPostUrl}
            onChange={(e) => setDraft({ ...draft, xPostUrl: e.target.value })}
          />
        </Field>
        <SwitchField
          label="BestDesignsOnX 精选"
          checked={draft.pickedByBestDesignsOnX}
          onChange={(pickedByBestDesignsOnX) =>
            setDraft({ ...draft, pickedByBestDesignsOnX })
          }
        />
        <SwitchField
          label="发布"
          checked={draft.enabled}
          onChange={(enabled) => setDraft({ ...draft, enabled })}
        />
        <div className="flex items-end gap-2 md:col-span-2">
          <Button type="button" disabled={isPending} onClick={save}>
            {editingId ? "保存修改" : "添加 Craft"}
          </Button>
          {editingId && (
            <Button type="button" variant="ghost" onClick={startCreate}>
              取消编辑
            </Button>
          )}
        </div>
      </div>
    </SectionShell>
  )
}

function RegistrySection({
  catalog,
  rows,
}: {
  catalog: RegistryCatalogAdminRow[]
  rows: RegistryOverrideAdminRow[]
}) {
  const [draft, setDraft] = useState<RegistryOverrideInput>(emptyRegistry)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [preview, setPreview] = useState<MediaItem | null>(null)
  const [isPending, startTransition] = useTransition()
  const catalogKeys = new Set(
    catalog.map((item) => `${item.kind}:${item.name}:${item.locale}`)
  )
  const draftIsCustom = !catalogKeys.has(
    `${draft.kind}:${draft.name}:${draft.locale}`
  )
  const startCreate = () => {
    setEditingId(null)
    setDraft(emptyRegistry())
    setPreview(null)
  }
  const startEdit = (row: RegistryOverrideAdminRow) => {
    setEditingId(row.id)
    setDraft({
      kind: row.kind as "block" | "component",
      name: row.name,
      locale: row.locale as "zh" | "en",
      title: row.title,
      description: row.description,
      sourceCode: row.sourceCode,
      category: row.category,
      href: row.href,
      previewMediaId: row.previewMediaId,
      enabled: row.enabled,
    })
    setPreview(row.preview)
  }
  const selectCatalogItem = (key: string | null) => {
    if (!key) return

    const item = catalog.find(
      (candidate) =>
        `${candidate.kind}:${candidate.name}:${candidate.locale}` === key
    )
    if (!item) return

    setEditingId(item.id)
    setDraft({
      kind: item.kind,
      name: item.name,
      locale: item.locale,
      title: item.title,
      description: item.description,
      sourceCode: item.sourceCode,
      category: item.category,
      href: item.href,
      previewMediaId: item.previewMediaId,
      enabled: item.enabled,
    })
    setPreview(item.preview)
  }
  const save = () => {
    const next = registryOverrideSchema.safeParse({
      ...draft,
      previewMediaId: preview?.id ?? null,
    })
    if (!next.success) {
      toast.add({ type: "error", title: "请检查 Registry 字段" })
      return
    }
    if (draftIsCustom && !next.data.sourceCode.trim() && !next.data.href) {
      toast.add({
        type: "error",
        title: "自定义 Block / Component 必须填写组件源码或详情链接",
      })
      return
    }
    if (!draftIsCustom) next.data.sourceCode = ""
    startTransition(async () => {
      const result = await saveRegistryOverrideAction(editingId, next.data)
      if (!result.ok) {
        toast.add({ type: "error", title: result.error })
        return
      }
      toast.add({ type: "success", title: "Registry 条目已保存" })
      window.location.reload()
    })
  }
  const move = (index: number, direction: -1 | 1) => {
    const next = moveItem(rows, index, direction)
    if (!next) return
    startTransition(async () => {
      await reorderRegistryOverridesAction(next.map((row) => row.id))
      window.location.reload()
    })
  }
  return (
    <SectionShell
      title="Blocks / Components"
      description="管理代码注册表项，也可以直接在后台编写自定义 Block / Component 的 TSX 源码，实时预览后发布。"
      onCreate={startCreate}
    >
      <Field className="mb-4">
        <FieldLabel>从代码注册表选择</FieldLabel>
        <Select
          value={
            draft.name
              ? `${draft.kind}:${draft.name}:${draft.locale}`
              : undefined
          }
          onValueChange={selectCatalogItem}
        >
          <SelectTrigger>
            <SelectValue placeholder="选择已有 Block / Component" />
          </SelectTrigger>
          <SelectContent>
            {catalog.map((item) => {
              const key = `${item.kind}:${item.name}:${item.locale}`
              return (
                <SelectItem key={key} value={key}>
                  {item.kind === "block" ? "Block" : "Component"} ·{" "}
                  {item.locale} · {item.sourceTitle} ({item.name})
                </SelectItem>
              )
            })}
          </SelectContent>
        </Select>
        <p className="text-xs text-muted-foreground">
          选择后自动填入注册表名称和来源信息；名称输入框只用于代码中不存在的自定义条目。
          自定义条目可写组件源码，也可以填写外部演示链接。
        </p>
      </Field>
      <div className="mb-5 flex flex-col gap-3">
        {rows.map((row, index) => (
          <div
            key={row.id}
            className="flex items-center gap-3 rounded-lg border border-line p-3"
          >
            <MediaThumb item={row.preview} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">
                {row.title || row.name}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {row.kind} ·{" "}
                {catalogKeys.has(`${row.kind}:${row.name}:${row.locale}`)
                  ? "代码注册表"
                  : "自定义"}{" "}
                · {row.category || "未分类"} · {row.enabled ? "显示" : "隐藏"}
              </p>
            </div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => startEdit(row)}
            >
              编辑
            </Button>
            <RowActions
              index={index}
              length={rows.length}
              onMove={(direction) => move(index, direction)}
              onDelete={() => {
                startTransition(async () => {
                  await deleteRegistryOverrideAction(row.id)
                  window.location.reload()
                })
              }}
            />
          </div>
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Field>
          <FieldLabel>类型</FieldLabel>
          <Select
            value={draft.kind}
            onValueChange={(kind) =>
              setDraft({
                ...draft,
                kind: kind as RegistryOverrideInput["kind"],
              })
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="block">Block</SelectItem>
              <SelectItem value="component">Component</SelectItem>
            </SelectContent>
          </Select>
        </Field>
        <Field>
          <FieldLabel>名称 / slug</FieldLabel>
          <Input
            value={draft.name}
            onChange={(e) => setDraft({ ...draft, name: e.target.value })}
          />
          <p className="text-xs text-muted-foreground">
            自定义 slug
            仅支持小写字母、数字和连字符；未填写链接时使用系统内置详情页。
          </p>
        </Field>
        <Field>
          <FieldLabel>语言</FieldLabel>
          <LocaleSelect
            id="registry-locale"
            value={draft.locale}
            onChange={(locale) => setDraft({ ...draft, locale })}
          />
        </Field>
        <Field>
          <FieldLabel>标题</FieldLabel>
          <Input
            value={draft.title}
            onChange={(e) => setDraft({ ...draft, title: e.target.value })}
          />
        </Field>
        <Field>
          <FieldLabel>分类</FieldLabel>
          <Input
            value={draft.category}
            onChange={(e) => setDraft({ ...draft, category: e.target.value })}
          />
        </Field>
        <Field>
          <FieldLabel>链接</FieldLabel>
          <Input
            value={draft.href}
            onChange={(e) => setDraft({ ...draft, href: e.target.value })}
          />
        </Field>
        <Field className="md:col-span-2">
          <FieldLabel>描述</FieldLabel>
          <Textarea
            value={draft.description}
            onChange={(e) =>
              setDraft({ ...draft, description: e.target.value })
            }
            rows={3}
          />
        </Field>
        {draftIsCustom ? (
          <Field className="md:col-span-2">
            <FieldLabel>组件源码与实时预览</FieldLabel>
            <RegistryCodeEditor
              value={draft.sourceCode}
              onChange={(sourceCode) => setDraft({ ...draft, sourceCode })}
            />
          </Field>
        ) : (
          <div className="rounded-xl border border-dashed border-line p-4 text-sm text-muted-foreground md:col-span-2">
            当前条目的实现代码来自源码注册表。这里只管理公开列表中的标题、描述、分类、预览、排序和显隐。
          </div>
        )}
        <Field>
          <FieldLabel>预览图</FieldLabel>
          <MediaField
            value={preview}
            onChange={(media) => {
              setPreview(media)
              setDraft({ ...draft, previewMediaId: media?.id ?? null })
            }}
          />
        </Field>
        <SwitchField
          label="显示"
          checked={draft.enabled}
          onChange={(enabled) => setDraft({ ...draft, enabled })}
        />
        <div className="flex items-end gap-2 md:col-span-2">
          <Button type="button" disabled={isPending} onClick={save}>
            {editingId ? "保存修改" : "添加 Registry 项"}
          </Button>
          {editingId && (
            <Button type="button" variant="ghost" onClick={startCreate}>
              取消编辑
            </Button>
          )}
        </div>
      </div>
    </SectionShell>
  )
}

function MediaThumb({ item }: { item: MediaItem | null }) {
  if (!item)
    return (
      <div className="flex size-10 shrink-0 items-center justify-center rounded-md border border-line bg-muted/30 text-[10px] text-muted-foreground">
        无图
      </div>
    )
  return (
    <div className="size-10 shrink-0 overflow-hidden rounded-md border border-line">
      <img
        src={`/media/${item.key}`}
        alt={item.alt || item.fileName}
        className="size-full"
        style={imageFitStyle("mediaThumbnail")}
      />
    </div>
  )
}
