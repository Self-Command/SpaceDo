"use client"

import { useState, useTransition } from "react"
import { PlusIcon } from "lucide-react"
import { useTranslations } from "next-intl"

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
import { toast } from "@/components/ui/toast"
import { SOCIAL_PLATFORMS } from "@/features/portfolio/lib/social-platforms"

import { AdminPageHeader } from "../components/admin-page"
import { ConfirmDelete } from "../components/form/confirm-delete"
import { SortableList } from "../components/form/sortable-list"
import { useSortableItems } from "../hooks/use-sortable-items"
import {
  deleteSocialLinkAction,
  reorderSocialLinksAction,
  saveSocialLinkAction,
} from "./actions"
import type { SocialLinkInput } from "./schema"

type SocialLinkRow = SocialLinkInput & { id: string }

export function SocialLinksManager({ links }: { links: SocialLinkRow[] }) {
  const t = useTranslations("admin")
  const [items, setItems] = useState(links)
  const [draft, setDraft] = useState<SocialLinkInput>({
    platform: "github",
    handle: "",
    url: "",
    sameAs: true,
  })
  const [, startTransition] = useTransition()
  const { ordered, onReorder, onCommit } = useSortableItems(
    items,
    reorderSocialLinksAction
  )

  const save = (id: string | null, input: SocialLinkInput) => {
    startTransition(async () => {
      const result = await saveSocialLinkAction(id, input)
      if (!result.ok) {
        toast.add({ type: "error", title: t("common.checkFields") })
        return
      }
      toast.add({ type: "success", title: t("common.saved") })
      window.location.reload()
    })
  }

  const remove = (id: string) => {
    startTransition(async () => {
      const result = await deleteSocialLinkAction(id)
      if (result.ok)
        setItems((current) => current.filter((item) => item.id !== id))
    })
  }

  return (
    <>
      <AdminPageHeader
        title={t("social.title")}
        description={t("social.description")}
      />

      <SortableList
        items={ordered}
        getId={(item) => item.id}
        onReorder={onReorder}
        onCommit={onCommit}
        dragLabel={t("common.dragToReorder")}
        renderItem={(item) => (
          <SocialRow
            item={item}
            onSave={(next) => save(item.id, next)}
            onDelete={() => remove(item.id)}
          />
        )}
      />

      <section className="flex flex-col gap-4 rounded-xl border border-line p-4">
        <h2 className="text-sm font-medium">{t("social.add")}</h2>
        <SocialFields value={draft} onChange={setDraft} />
        <Button
          type="button"
          className="w-fit"
          disabled={!draft.url.trim()}
          onClick={() => {
            save(null, draft)
            setDraft({ platform: "github", handle: "", url: "", sameAs: true })
          }}
        >
          <PlusIcon />
          {t("common.add")}
        </Button>
      </section>
    </>
  )
}

function SocialRow({
  item,
  onSave,
  onDelete,
}: {
  item: SocialLinkRow
  onSave: (value: SocialLinkInput) => void
  onDelete: () => void
}) {
  const t = useTranslations("admin")
  const [value, setValue] = useState<SocialLinkInput>(item)

  return (
    <div className="flex flex-wrap items-end gap-3 p-4">
      <div className="min-w-56 flex-1">
        <SocialFields value={value} onChange={setValue} />
      </div>
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onSave(value)}
        >
          {t("common.save")}
        </Button>
        <ConfirmDelete
          title={t("social.deleteTitle")}
          description={t("social.deleteDescription")}
          onConfirm={onDelete}
          iconOnly
          label={t("common.delete")}
        />
      </div>
    </div>
  )
}

function SocialFields({
  value,
  onChange,
}: {
  value: SocialLinkInput
  onChange: (value: SocialLinkInput) => void
}) {
  const t = useTranslations("admin")
  return (
    <div className="grid gap-3 sm:grid-cols-[11rem_1fr_1fr_auto]">
      <Field>
        <FieldLabel>{t("social.platform")}</FieldLabel>
        <Select
          items={Object.fromEntries(
            Object.entries(SOCIAL_PLATFORMS).map(([key, platform]) => [
              key,
              platform.label,
            ])
          )}
          value={value.platform}
          onValueChange={(platform) =>
            onChange({
              ...value,
              platform: platform as SocialLinkInput["platform"],
            })
          }
        >
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(SOCIAL_PLATFORMS).map(([key, platform]) => (
              <SelectItem key={key} value={key}>
                {platform.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>
      <Field>
        <FieldLabel>{t("social.handle")}</FieldLabel>
        <Input
          value={value.handle}
          placeholder="@handle"
          onChange={(event) =>
            onChange({ ...value, handle: event.target.value })
          }
        />
      </Field>
      <Field>
        <FieldLabel>{t("social.url")}</FieldLabel>
        <Input
          value={value.url}
          placeholder="https://"
          onChange={(event) => onChange({ ...value, url: event.target.value })}
        />
      </Field>
      <Field orientation="horizontal" className="pb-2">
        <FieldContent>
          <FieldLabel>{t("social.sameAs")}</FieldLabel>
        </FieldContent>
        <Switch
          checked={value.sameAs}
          onCheckedChange={(sameAs) => onChange({ ...value, sameAs })}
        />
      </Field>
    </div>
  )
}
