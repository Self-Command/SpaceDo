import { AstroidIcon, CodeXmlIcon, HeartIcon, TerminalIcon } from "lucide-react"
import { getTranslations } from "next-intl/server"

import { IconTile } from "@/components/ui/icon-tile"

export async function ComponentBenefits() {
  const t = await getTranslations("componentsUi.benefits")

  return (
    <section aria-labelledby="component-benefits-title">
      <h2 id="component-benefits-title" className="sr-only">
        {t("aria")}
      </h2>

      <ul className="grid grid-cols-1 sm:grid-cols-2">
        <Benefit
          icon={<HeartIcon />}
          title={t("builtWithCare.title")}
          description={t("builtWithCare.description")}
        />
        <Benefit
          icon={<TerminalIcon />}
          title={t("oneCommand.title")}
          description={t("oneCommand.description")}
        />
        <Benefit
          icon={<CodeXmlIcon />}
          title={t("yours.title")}
          description={t("yours.description")}
        />
        <Benefit
          icon={<AstroidIcon />}
          title={t("agentReady.title")}
          description={t("agentReady.description")}
        />
      </ul>
    </section>
  )
}

function Benefit({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode
  title: string
  description: string
}) {
  return (
    <li className="screen-line-bottom flex gap-3 border-line p-4 sm:odd:border-r">
      <IconTile aria-hidden>{icon}</IconTile>
      <div className="flex-1">
        <h3 className="mb-1 text-base/6 font-medium">{title}</h3>
        <p className="text-sm text-pretty text-muted-foreground">
          {description}
        </p>
      </div>
    </li>
  )
}
