"use client"

import { useState, useTransition } from "react"
import { SaveIcon } from "lucide-react"
import { useTranslations } from "next-intl"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"

import { FormSection } from "../components/form/form-layout"
import { saveSiteConfigAction } from "./config-actions"

const SECTIONS = [
  {
    key: "navigation",
    title: "导航",
    description:
      "main / more / mobile / footer 链接、顺序、外部链接和启用状态。",
  },
  {
    key: "footer",
    title: "页脚",
    description: "页脚标题、说明、分栏、版权和政策链接。",
  },
  {
    key: "features",
    title: "Feature Flags",
    description: "所有系统能力的启停；不会限制后台管理入口。",
  },
  {
    key: "numbers",
    title: "Numbers",
    description: "首页和 /stats 的数字、来源、排序和可见性。",
  },
  {
    key: "recognition",
    title: "Recognition",
    description: "奖项、认证、著作权和商标的统一列表。",
  },
  {
    key: "integrations",
    title: "Integrations",
    description: "Insights / WakaTime / GitHub Contributions 的配置。",
  },
] as const

export function SiteConfigForm({
  initial,
}: {
  initial: Record<string, unknown>
}) {
  const t = useTranslations("admin")
  const [values, setValues] = useState(() =>
    Object.fromEntries(
      SECTIONS.map((section) => [
        section.key,
        JSON.stringify(initial[section.key] ?? {}, null, 2),
      ])
    )
  )
  const [isPending, startTransition] = useTransition()

  const save = (key: (typeof SECTIONS)[number]["key"]) => {
    startTransition(async () => {
      const result = await saveSiteConfigAction(key, values[key])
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
          <Textarea
            value={values[section.key]}
            onChange={(event) =>
              setValues((current) => ({
                ...current,
                [section.key]: event.target.value,
              }))
            }
            className="min-h-48 font-mono text-xs"
            spellCheck={false}
          />
          <div className="flex justify-end">
            <Button
              type="button"
              disabled={isPending}
              onClick={() => save(section.key)}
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
