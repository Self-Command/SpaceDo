"use client"

import { useState } from "react"
import { useRouter } from "@/i18n/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { useTranslations } from "next-intl"
import { Controller, useForm } from "react-hook-form"

import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { toast } from "@/components/ui/toast"

import { ConfirmDelete } from "../components/form/confirm-delete"
import { FormActions, FormSection } from "../components/form/form-layout"
import { IconPicker, type IconValue } from "../components/form/icon-picker"
import { MarkdownField } from "../components/form/markdown-field"
import { PeriodFields } from "../components/form/period-fields"
import { TagInput } from "../components/form/tag-input"
import { useActionSubmit } from "../hooks/use-action-submit"
import { deleteProjectAction, saveProjectAction } from "./actions"
import { projectSchema, type ProjectInput } from "./schemas"

export function ProjectForm({
  id,
  initial,
  icon: initialIcon,
}: {
  id: string | null
  initial: ProjectInput | null
  icon: IconValue
}) {
  const t = useTranslations("admin")
  const router = useRouter()
  const [icon, setIcon] = useState(initialIcon)
  const form = useForm<ProjectInput>({
    resolver: zodResolver(projectSchema),
    defaultValues: initial ?? {
      title: "",
      url: "",
      startDate: "",
      endDate: null,
      description: "",
      skills: [],
      icon: { slug: null, mediaId: null },
      isExpanded: false,
    },
  })
  const { register, control, formState } = form
  const { onSubmit, isPending } = useActionSubmit(
    form,
    (values) => saveProjectAction(id, values),
    {
      successMessage: id ? t("common.saved") : t("projects.added"),
      onSuccess: (result) => {
        if (
          !id &&
          "data" in result &&
          result.data &&
          typeof result.data === "object" &&
          "id" in result.data
        ) {
          router.replace(`/console/projects/${String(result.data.id)}`)
        }
      },
    }
  )

  return (
    <form onSubmit={onSubmit} noValidate>
      <FormSection
        title={t("projects.details")}
        description={t("projects.detailsHint")}
      >
        <Field>
          <FieldLabel htmlFor="title">{t("projects.titleField")}</FieldLabel>
          <Input id="title" {...register("title")} />
        </Field>
        <Field>
          <FieldLabel htmlFor="url">{t("common.url")}</FieldLabel>
          <Input id="url" placeholder="https://" {...register("url")} />
        </Field>
        <Controller
          control={control}
          name="endDate"
          render={({ field: endField }) => (
            <Controller
              control={control}
              name="startDate"
              render={({ field: startField }) => (
                <PeriodFields
                  start={startField.value}
                  end={endField.value}
                  onStartChange={startField.onChange}
                  onEndChange={endField.onChange}
                />
              )}
            />
          )}
        />
        <Field>
          <FieldLabel>{t("common.skills")}</FieldLabel>
          <Controller
            control={control}
            name="skills"
            render={({ field }) => (
              <TagInput value={field.value} onChange={field.onChange} />
            )}
          />
        </Field>
        <Field>
          <FieldLabel>{t("common.description")}</FieldLabel>
          <Controller
            control={control}
            name="description"
            render={({ field }) => (
              <MarkdownField value={field.value} onChange={field.onChange} />
            )}
          />
        </Field>
      </FormSection>

      <FormSection
        title={t("projects.icon")}
        description={t("projects.iconHint")}
      >
        <Controller
          control={control}
          name="icon"
          render={({ field }) => (
            <IconPicker
              value={icon}
              onChange={(next) => {
                setIcon(next)
                field.onChange({
                  slug: next.simpleIcon?.slug ?? null,
                  mediaId: next.media?.id ?? null,
                })
              }}
            />
          )}
        />
        <Field orientation="horizontal">
          <FieldContent>
            <FieldLabel>{t("common.expandedByDefault")}</FieldLabel>
            <FieldDescription>{t("common.expandedHint")}</FieldDescription>
          </FieldContent>
          <Controller
            control={control}
            name="isExpanded"
            render={({ field }) => (
              <Switch checked={field.value} onCheckedChange={field.onChange} />
            )}
          />
        </Field>
      </FormSection>

      <FormActions
        isPending={isPending}
        isDirty={formState.isDirty}
        submitLabel={t("common.saveChanges")}
      >
        {id && (
          <ConfirmDelete
            title={t("projects.deleteTitle")}
            description={t("projects.deleteDescription")}
            onConfirm={async () => {
              await deleteProjectAction(id)
              toast.add({ type: "success", title: t("projects.deleted") })
              router.replace("/console/projects")
            }}
          />
        )}
      </FormActions>
    </form>
  )
}
