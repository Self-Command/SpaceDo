"use client"

import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useTranslations } from "next-intl"
import { Controller, useForm } from "react-hook-form"

import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { MediaField } from "@/features/media/components/media-field"
import type { MediaItem } from "@/features/media/types"

import { FormActions, FormSection } from "../components/form/form-layout"
import { MarkdownField } from "../components/form/markdown-field"
import { TagInput } from "../components/form/tag-input"
import { useActionSubmit } from "../hooks/use-action-submit"
import { saveProfileAction } from "./actions"
import { profileSchema, type ProfileInput } from "./schema"

export function ProfileForm({
  initial,
  avatar: initialAvatar,
  ogImage: initialOgImage,
}: {
  initial: ProfileInput
  avatar: MediaItem | null
  ogImage: MediaItem | null
}) {
  const t = useTranslations("admin")
  const [avatar, setAvatar] = useState(initialAvatar)
  const [ogImage, setOgImage] = useState(initialOgImage)
  const form = useForm<ProfileInput>({
    resolver: zodResolver(profileSchema),
    defaultValues: initial,
  })
  const { register, control, formState } = form
  const errors = formState.errors
  const { onSubmit, isPending } = useActionSubmit(form, saveProfileAction, {
    successMessage: t("profile.saved"),
  })

  return (
    <form onSubmit={onSubmit} noValidate>
      <FormSection
        title={t("profile.identity")}
        description={t("profile.identityHint")}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field data-invalid={Boolean(errors.displayName) || undefined}>
            <FieldLabel htmlFor="displayName">
              {t("profile.displayName")}
            </FieldLabel>
            <Input id="displayName" {...register("displayName")} />
            <FieldError>
              {errors.displayName ? t("common.checkFields") : null}
            </FieldError>
          </Field>
          <Field>
            <FieldLabel htmlFor="username">{t("profile.username")}</FieldLabel>
            <Input id="username" {...register("username")} />
          </Field>
          <Field>
            <FieldLabel htmlFor="firstName">
              {t("profile.firstName")}
            </FieldLabel>
            <Input id="firstName" {...register("firstName")} />
          </Field>
          <Field>
            <FieldLabel htmlFor="lastName">{t("profile.lastName")}</FieldLabel>
            <Input id="lastName" {...register("lastName")} />
          </Field>
          <Field>
            <FieldLabel htmlFor="jobTitle">{t("profile.jobTitle")}</FieldLabel>
            <Input id="jobTitle" {...register("jobTitle")} />
          </Field>
          <Field>
            <FieldLabel htmlFor="location">{t("profile.location")}</FieldLabel>
            <Input id="location" {...register("location")} />
          </Field>
        </div>

        <Field>
          <FieldLabel htmlFor="taglines">{t("profile.taglines")}</FieldLabel>
          <Controller
            control={control}
            name="taglines"
            render={({ field }) => (
              <TagInput
                id="taglines"
                value={field.value}
                onChange={field.onChange}
              />
            )}
          />
          <FieldDescription>{t("profile.taglinesHint")}</FieldDescription>
        </Field>

        <Field>
          <FieldLabel htmlFor="about">{t("profile.about")}</FieldLabel>
          <Controller
            control={control}
            name="about"
            render={({ field }) => (
              <MarkdownField
                id="about"
                value={field.value}
                onChange={field.onChange}
                rows={8}
                placeholder={t("profile.aboutPlaceholder")}
              />
            )}
          />
        </Field>
      </FormSection>

      <FormSection
        title={t("profile.contact")}
        description={t("profile.contactHint")}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="email">{t("profile.email")}</FieldLabel>
            <Input id="email" type="email" {...register("email")} />
          </Field>
          <Field>
            <FieldLabel htmlFor="phone">{t("profile.phone")}</FieldLabel>
            <Input id="phone" placeholder="+86..." {...register("phone")} />
          </Field>
          <Field>
            <FieldLabel htmlFor="timeZone">{t("profile.timeZone")}</FieldLabel>
            <Input id="timeZone" {...register("timeZone")} />
          </Field>
        </div>

        <Field>
          <FieldLabel htmlFor="keywords">{t("profile.keywords")}</FieldLabel>
          <Controller
            control={control}
            name="keywords"
            render={({ field }) => (
              <TagInput
                id="keywords"
                value={field.value}
                onChange={field.onChange}
              />
            )}
          />
        </Field>
      </FormSection>

      <FormSection
        title={t("profile.images")}
        description={t("profile.imagesHint")}
      >
        <Field>
          <FieldLabel htmlFor="avatar">{t("profile.avatar")}</FieldLabel>
          <Controller
            control={control}
            name="avatarId"
            render={({ field }) => (
              <MediaField
                id="avatar"
                value={avatar}
                previewClassName="rounded-full"
                onChange={(item) => {
                  setAvatar(item)
                  field.onChange(item?.id ?? null)
                }}
              />
            )}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="ogImage">{t("profile.ogImage")}</FieldLabel>
          <Controller
            control={control}
            name="ogImageId"
            render={({ field }) => (
              <MediaField
                id="ogImage"
                value={ogImage}
                onChange={(item) => {
                  setOgImage(item)
                  field.onChange(item?.id ?? null)
                }}
              />
            )}
          />
        </Field>
      </FormSection>

      <FormActions
        isPending={isPending}
        isDirty={formState.isDirty}
        submitLabel={t("common.saveChanges")}
      />
    </form>
  )
}
