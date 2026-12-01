import "@/styles/globals.css"

import { messages } from "@/i18n/messages"
import { NextIntlClientProvider } from "next-intl"
import { NuqsAdapter } from "nuqs/adapters/next/app"

import { fontVariables } from "@/lib/fonts"
import { Providers } from "@/components/providers"

export default function PreviewRootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={fontVariables} suppressHydrationWarning>
      <body>
        <NextIntlClientProvider
          locale="en"
          messages={messages.en}
          timeZone="Asia/Shanghai"
        >
          <Providers>
            <NuqsAdapter>{children}</NuqsAdapter>
          </Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
