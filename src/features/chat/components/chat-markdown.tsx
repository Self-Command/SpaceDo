"use client"

import Markdown from "react-markdown"
import remarkGfm from "remark-gfm"

import { sanitizeAssistantText } from "../lib/sanitize"

export function ChatMarkdown({ children }: { children: string }) {
  const text = sanitizeAssistantText(children)
  if (!text) return null

  return (
    <Markdown
      remarkPlugins={[remarkGfm]}
      components={{
        a: ({ href, children: linkChildren }) => {
          if (!href) return <>{linkChildren}</>

          if (href.startsWith("/") && !href.startsWith("//")) {
            return (
              <a className="link-underline" href={href}>
                {linkChildren}
              </a>
            )
          }

          try {
            const { protocol } = new URL(href)
            if (protocol === "https:" || protocol === "http:") {
              return (
                <a
                  className="link-underline"
                  href={href}
                  target="_blank"
                  rel="nofollow noopener"
                >
                  {linkChildren}
                </a>
              )
            }
          } catch {
            // Drop malformed and non-http links.
          }

          return <>{linkChildren}</>
        },
      }}
    >
      {text}
    </Markdown>
  )
}
