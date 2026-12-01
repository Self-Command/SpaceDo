"use client"

import { useState, useTransition } from "react"
import { GraduationCapIcon, PlusIcon } from "lucide-react"
import { useTranslations } from "next-intl"

import { Button } from "@/components/ui/button"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { toast } from "@/components/ui/toast"

import { AdminPageHeader } from "../components/admin-page"
import { ConfirmDelete } from "../components/form/confirm-delete"
import { FormActions, FormSection } from "../components/form/form-layout"
import { MarkdownField } from "../components/form/markdown-field"
import { PeriodFields } from "../components/form/period-fields"
import { SortableList } from "../components/form/sortable-list"
import { TagInput } from "../components/form/tag-input"
import { ListEmpty } from "../components/list-empty"
import { useSortableItems } from "../hooks/use-sortable-items"
import {
  deleteEducationAction,
  reorderEducationAction,
  saveEducationAction,
} from "./actions"
import type { EducationInput } from "./schemas"

type EducationRow = EducationInput & {
  id: string
  createdAt: Date | string
  updatedAt: Date | string
}

const EMPTY: EducationInput = {
  school: "",
  degree: "",
  fieldOfStudy: "",
  startDate: "",
  endDate: null,
  description: "",
  skills: [],
  isExpanded: false,
}

export function EducationManager({ items }: { items: EducationRow[] }) {
  const t = useTranslations("admin")
  const [editor, setEditor] = useState<{
    id: string | null
    values: EducationInput
  } | null>(null)
  const [isPending, startTransition] = useTransition()
  const { ordered, onReorder, onCommit } = useSortableItems(
    items,
    reorderEducationAction
  )

  const save = () => {
    if (!editor) return
    startTransition(async () => {
      const result = await saveEducationAction(editor.id, editor.values)
      if (result.ok) {
        toast.add({ type: "success", title: t("common.saved") })
        setEditor(null)
        window.location.reload()
      } else {
        toast.add({ type: "error", title: t("common.checkFields") })
      }
    })
  }

  const newButton = (
    <Button
      type="button"
      onClick={() => setEditor({ id: null, values: EMPTY })}
    >
      <PlusIcon />
      {t("education.new")}
    </Button>
  )

  return (
    <>
      <AdminPageHeader
        title={t("education.title")}
        description={t("education.description")}
        actions={items.length ? newButton : undefined}
      />

      {items.length === 0 ? (
        <ListEmpty
          icon={<GraduationCapIcon />}
          title={t("education.empty")}
          description={t("education.emptyHint")}
          action={newButton}
        />
      ) : (
        <SortableList
          items={ordered}
          getId={(item) => item.id}
          onReorder={onReorder}
          onCommit={onCommit}
          dragLabel={t("common.dragToReorder")}
          renderItem={(item) => (
            <div className="flex flex-wrap items-center gap-3 p-4">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{item.school}</p>
                <p className="text-xs text-muted-foreground">
                  {[item.degree, item.fieldOfStudy].filter(Boolean).join(" · ")}
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setEditor({ id: item.id, values: item })}
              >
                {t("common.edit")}
              </Button>
              <ConfirmDelete
                iconOnly
                title={t("education.deleteTitle")}
                description={t("education.deleteDescription")}
                onConfirm={async () => {
                  await deleteEducationAction(item.id)
                  toast.add({ type: "success", title: t("education.deleted") })
                  window.location.reload()
                }}
              />
            </div>
          )}
        />
      )}

      {editor && (
        <form
          className="rounded-xl border border-line p-4"
          onSubmit={(event) => {
            event.preventDefault()
            save()
          }}
        >
          <FormSection
            title={editor.id ? t("education.edit") : t("education.new")}
            className="pt-0"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel>{t("education.school")}</FieldLabel>
                <Input
                  value={editor.values.school}
                  onChange={(event) =>
                    setEditor({
                      ...editor,
                      values: { ...editor.values, school: event.target.value },
                    })
                  }
                />
              </Field>
              <Field>
                <FieldLabel>{t("education.degree")}</FieldLabel>
                <Input
                  value={editor.values.degree}
                  onChange={(event) =>
                    setEditor({
                      ...editor,
                      values: { ...editor.values, degree: event.target.value },
                    })
                  }
                />
              </Field>
              <Field>
                <FieldLabel>{t("education.field")}</FieldLabel>
                <Input
                  value={editor.values.fieldOfStudy}
                  onChange={(event) =>
                    setEditor({
                      ...editor,
                      values: {
                        ...editor.values,
                        fieldOfStudy: event.target.value,
                      },
                    })
                  }
                />
              </Field>
            </div>
            <PeriodFields
              start={editor.values.startDate}
              end={editor.values.endDate}
              onStartChange={(startDate) =>
                setEditor({
                  ...editor,
                  values: { ...editor.values, startDate },
                })
              }
              onEndChange={(endDate) =>
                setEditor({ ...editor, values: { ...editor.values, endDate } })
              }
            />
            <Field>
              <FieldLabel>{t("common.skills")}</FieldLabel>
              <TagInput
                value={editor.values.skills}
                onChange={(skills) =>
                  setEditor({ ...editor, values: { ...editor.values, skills } })
                }
              />
            </Field>
            <Field>
              <FieldLabel>{t("common.description")}</FieldLabel>
              <MarkdownField
                value={editor.values.description}
                onChange={(description) =>
                  setEditor({
                    ...editor,
                    values: { ...editor.values, description },
                  })
                }
              />
            </Field>
            <Field orientation="horizontal">
              <FieldContent>
                <FieldLabel>{t("common.expandedByDefault")}</FieldLabel>
                <FieldDescription>{t("common.expandedHint")}</FieldDescription>
              </FieldContent>
              <Switch
                checked={editor.values.isExpanded}
                onCheckedChange={(isExpanded) =>
                  setEditor({
                    ...editor,
                    values: { ...editor.values, isExpanded },
                  })
                }
              />
            </Field>
            <FormActions
              isPending={isPending}
              isDirty
              submitLabel={t("common.saveChanges")}
            >
              <Button
                type="button"
                variant="ghost"
                onClick={() => setEditor(null)}
              >
                {t("common.cancel")}
              </Button>
            </FormActions>
          </FormSection>
        </form>
      )}
    </>
  )
}
