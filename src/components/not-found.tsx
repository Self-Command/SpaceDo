import { Link } from "@/i18n/navigation"
import { ArrowRightIcon } from "lucide-react"
import { getLocale, getTranslations } from "next-intl/server"

import { Button } from "@/components/ui/button"
import { Daikanoid } from "@/registry/blocks/not-found-01/components/daikanoid"

export async function NotFound() {
  const locale = await getLocale()
  const t = await getTranslations({ locale, namespace: "errors" })

  return (
    <div className="grid min-h-svh place-items-center py-6">
      <section className="max-lg:hidden">
        <Daikanoid />
      </section>

      <section className="flex flex-col items-center gap-6 lg:hidden">
        <h1 className="font-mono text-8xl font-medium">404</h1>
        <Button
          variant="eink"
          nativeButton={false}
          render={
            <Link href="/">
              {t("goHome")}
              <ArrowRightIcon />
            </Link>
          }
        />
      </section>
    </div>
  )
}
