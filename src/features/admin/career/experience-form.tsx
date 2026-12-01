"use client"

import { useState } from "react"
import { useRouter } from "@/i18n/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { ChevronRightIcon, PlusIcon, Trash2Icon } from "lucide-react"
import { useTranslations } from "next-intl"
import { Controller, useFieldArray, useForm } from "react-hook-form"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field"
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
import { MediaField } from "@/features/media/components/media-field"
import type { MediaItem } from "@/features/media/types"
import { POSITION_ICONS } from "@/features/portfolio/lib/position-icons"

import { ConfirmDelete } from "../components/form/confirm-delete"
import { FormActions, FormSection } from "../components/form/form-layout"
import { MarkdownField } from "../components/form/markdown-field"
import { PeriodFields } from "../components/form/period-fields"
import { SortableList } from "../components/form/sortable-list"
import { TagInput } from "../components/form/tag-input"
import { useActionSubmit } from "../hooks/use-action-submit"
import { deleteExperienceAction, saveExperienceAction } from "./actions"
import type { ExperienceFormData } from "./queries"
import {
  EMPLOYMENT_TYPES,
  experienceSchema,
  LOCATION_TYPES,
  type ExperienceInput,
  type PositionInput,
} from "./schemas"

const NONE = "__none__"
const POSITION_ICON_KEYS = Object.keys(
  POSITION_ICONS
) as (keyof typeof POSITION_ICONS)[]

function emptyPosition(): PositionInput {
  return {
    id: null,
    title: "",
    employmentType: "Full-time",
    startDate: "",
    endDate: null,
    description: "",
    skills: [],
    icon: "code",
    isExpanded: false,
    showInOverview: true,
  }
}

export function ExperienceForm({
  id,
  initial,
}: {
  id: string | null
  initial: ExperienceFormData | null
}) {
  const t = useTranslations("admin")
  const router = useRouter()
  const [logo, setLogo] = useState<MediaItem | null>(initial?.logo ?? null)
  const form = useForm<ExperienceInput>({
    resolver: zodResolver(experienceSchema),
    defaultValues: initial?.values ?? {
      companyName: "",
      companyWebsite: "",
      logoId: null,
      location: "",
      locationType: "",
      positions: [emptyPosition()],
    },
  })
  const { register, control, formState } = form
  const errors = formState.errors
  const positions = useFieldArray({
    control,
    name: "positions",
    keyName: "key",
  })
  const { onSubmit, isPending } = useActionSubmit(
    form,
    (values) => saveExperienceAction(id, values),
    {
      successMessage: id ? t("experience.saved") : t("experience.added"),
      onSuccess: (result) => {
        if (
          !id &&
          "data" in result &&
          result.data &&
          typeof result.data === "object" &&
          "id" in result.data
        ) {
          router.replace(`/console/experience/${String(result.data.id)}`)
        }
      },
    }
  )

  return (
    <form onSubmit={onSubmit} noValidate>
      <FormSection
        title={t("experience.company")}
        description={t("experience.companyHint")}
      >
        <Field data-invalid={Boolean(errors.companyName) || undefined}>
          <FieldLabel htmlFor="companyName">
            {t("experience.companyName")}
          </FieldLabel>
          <Input id="companyName" {...register("companyName")} />
          <FieldError>
            {errors.companyName ? t("common.checkFields") : null}
          </FieldError>
        </Field>
        <Field>
          <FieldLabel htmlFor="companyWebsite">
            {t("common.website")}
          </FieldLabel>
          <Input
            id="companyWebsite"
            placeholder="https://"
            {...register("companyWebsite")}
          />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="location">{t("common.location")}</FieldLabel>
            <Input id="location" {...register("location")} />
          </Field>
          <Field>
            <FieldLabel htmlFor="locationType">
              {t("experience.workArrangement")}
            </FieldLabel>
            <Controller
              control={control}
              name="locationType"
              render={({ field }) => (
                <Select
                  items={{
                    [NONE]: t("common.notSpecified"),
                    ...Object.fromEntries(
                      LOCATION_TYPES.map((type) => [
                        type,
                        t(`enums.location.${type}`),
                      ])
                    ),
                  }}
                  value={field.value || NONE}
                  onValueChange={(value) =>
                    field.onChange(value === NONE ? "" : value)
                  }
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={NONE}>
                      {t("common.notSpecified")}
                    </SelectItem>
                    {LOCATION_TYPES.map((type) => (
                      <SelectItem key={type} value={type}>
                        {t(`enums.location.${type}`)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </Field>
        </div>
        <Field>
          <FieldLabel htmlFor="logo">{t("common.logo")}</FieldLabel>
          <Controller
            control={control}
            name="logoId"
            render={({ field }) => (
              <MediaField
                id="logo"
                value={logo}
                previewClassName="rounded-full"
                onChange={(item) => {
                  setLogo(item)
                  field.onChange(item?.id ?? null)
                }}
              />
            )}
          />
        </Field>
      </FormSection>

      <FormSection
        title={t("experience.positions")}
        description={t("experience.positionsHint")}
      >
        <div className="flex flex-col gap-4">
          <SortableList
            items={positions.fields}
            getId={(field) => field.key}
            dragLabel={t("common.dragToReorder")}
            onReorder={(next) => {
              const target = next.findIndex(
                (field, index) => field.key !== positions.fields[index]?.key
              )
              if (target === -1) return
              const from = positions.fields.findIndex(
                (field) => field.key === next[target].key
              )
              positions.move(from, target)
            }}
            className="rounded-xl"
            itemClassName="items-start [&>button]:pt-3.5 [&>button]:self-start"
            renderItem={(field) => {
              const index = positions.fields.findIndex(
                (item) => item.key === field.key
              )
              return (
                <PositionFields
                  index={index}
                  form={form}
                  canRemove={positions.fields.length > 1}
                  onRemove={() => positions.remove(index)}
                />
              )
            }}
          />
          <Button
            type="button"
            variant="outline"
            className="w-fit"
            onClick={() => positions.prepend(emptyPosition())}
          >
            <PlusIcon />
            {t("experience.addPosition")}
          </Button>
        </div>
      </FormSection>

      <FormActions
        isPending={isPending}
        isDirty={formState.isDirty}
        submitLabel={t("common.saveChanges")}
      >
        {id && (
          <ConfirmDelete
            title={t("experience.deleteTitle")}
            description={t("experience.deleteDescription")}
            onConfirm={async () => {
              await deleteExperienceAction(id)
              toast.add({ type: "success", title: t("experience.deleted") })
              router.replace("/console/experience")
            }}
          />
        )}
      </FormActions>
    </form>
  )
}

function PositionFields({
  index,
  form,
  canRemove,
  onRemove,
}: {
  index: number
  form: ReturnType<typeof useForm<ExperienceInput>>
  canRemove: boolean
  onRemove: () => void
}) {
  const t = useTranslations("admin")
  const { register, control, watch } = form
  const prefix = `positions.${index}` as const
  const [open, setOpen] = useState(true)
  const title = watch(`${prefix}.title`)

  return (
    <div className="overflow-hidden rounded-xl border border-line">
      <div className="flex items-center gap-2 bg-muted/20 px-3 py-2">
        <button
          type="button"
          className="flex min-w-0 flex-1 items-center gap-2 text-left"
          onClick={() => setOpen((value) => !value)}
        >
          <ChevronRightIcon
            className={cn("size-4 transition-transform", open && "rotate-90")}
          />
          <span className="truncate text-sm font-medium">
            {title || t("experience.untitledPosition")}
          </span>
        </button>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={onRemove}
          disabled={!canRemove}
          aria-label={t("common.delete")}
        >
          <Trash2Icon />
        </Button>
      </div>
      {open && (
        <div className="flex flex-col gap-4 border-t border-line p-4">
          <Field>
            <FieldLabel htmlFor={`${prefix}.title`}>
              {t("experience.positionTitle")}
            </FieldLabel>
            <Input id={`${prefix}.title`} {...register(`${prefix}.title`)} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field>
              <FieldLabel>{t("experience.employmentType")}</FieldLabel>
              <Controller
                control={control}
                name={`${prefix}.employmentType`}
                render={({ field }) => (
                  <Select
                    items={Object.fromEntries(
                      EMPLOYMENT_TYPES.map((type) => [
                        type,
                        t(`enums.employment.${type}`),
                      ])
                    )}
                    value={field.value || EMPLOYMENT_TYPES[0]}
                    onValueChange={field.onChange}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {EMPLOYMENT_TYPES.map((type) => (
                        <SelectItem key={type} value={type}>
                          {t(`enums.employment.${type}`)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </Field>
            <Field>
              <FieldLabel>{t("experience.icon")}</FieldLabel>
              <Controller
                control={control}
                name={`${prefix}.icon`}
                render={({ field }) => (
                  <Select
                    items={Object.fromEntries(
                      POSITION_ICON_KEYS.map((key) => [
                        key,
                        t(`enums.positionIcon.${key}`),
                      ])
                    )}
                    value={field.value}
                    onValueChange={field.onChange}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {POSITION_ICON_KEYS.map((key) => (
                        <SelectItem key={key} value={key}>
                          {t(`enums.positionIcon.${key}`)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </Field>
          </div>
          <Controller
            control={control}
            name={`${prefix}.endDate`}
            render={({ field: endField }) => (
              <Controller
                control={control}
                name={`${prefix}.startDate`}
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
              name={`${prefix}.skills`}
              render={({ field }) => (
                <TagInput value={field.value} onChange={field.onChange} />
              )}
            />
          </Field>
          <Field>
            <FieldLabel>{t("common.description")}</FieldLabel>
            <Controller
              control={control}
              name={`${prefix}.description`}
              render={({ field }) => (
                <MarkdownField value={field.value} onChange={field.onChange} />
              )}
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field orientation="horizontal">
              <FieldContent>
                <FieldLabel>{t("common.expandedByDefault")}</FieldLabel>
                <FieldDescription>{t("common.expandedHint")}</FieldDescription>
              </FieldContent>
              <Controller
                control={control}
                name={`${prefix}.isExpanded`}
                render={({ field }) => (
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                )}
              />
            </Field>
            <Field orientation="horizontal">
              <FieldContent>
                <FieldLabel>{t("experience.showInOverview")}</FieldLabel>
                <FieldDescription>
                  {t("experience.showInOverviewHint")}
                </FieldDescription>
              </FieldContent>
              <Controller
                control={control}
                name={`${prefix}.showInOverview`}
                render={({ field }) => (
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                )}
              />
            </Field>
          </div>
        </div>
      )}
    </div>
  )
}
