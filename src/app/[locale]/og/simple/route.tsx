import { readFileSync } from "node:fs"
import { join } from "node:path"
import { ImageResponse } from "next/og"

import { SITE_INFO } from "@/config/site"
import { BrandMark } from "@/components/brand-mark"
import { getSiteSeo } from "@/features/page-text/data/queries"

import { clampParam } from "../params"

const geistSemiBold = readFileSync(
  join(process.cwd(), "src/assets/fonts/Geist-SemiBold.ttf")
)

const geistMonoRegular = readFileSync(
  join(process.cwd(), "src/assets/fonts/GeistMono-Regular.ttf")
)

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)

  const title = clampParam(searchParams.get("title"), 160, "SpaceDo")
  const description = clampParam(searchParams.get("description"), 320)
  const site = await getSiteSeo("zh").catch(() => null)
  const host = new URL(request.url).host
  const brand = (site?.manifestShortName || SITE_INFO.name).toUpperCase()

  return new ImageResponse(
    <div
      style={{
        display: "flex",
        width: "100%",
        height: "100%",
        background: "#e4e4e7",
        padding: 40,
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          flex: 1,
          overflow: "hidden",
          borderRadius: 28,
          border: "6px solid #d4d4d8",
          background: "#ffffff",
          boxShadow: "0 30px 80px rgba(0,0,0,0.22)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            height: 52,
            padding: "0 20px",
            borderBottom: "1px solid #e4e4e7",
            background: "#f4f4f5",
          }}
        >
          <div style={{ display: "flex", gap: 8 }}>
            <span
              style={{
                display: "flex",
                width: 11,
                height: 11,
                borderRadius: 99,
                background: "#d4d4d8",
              }}
            />
            <span
              style={{
                display: "flex",
                width: 11,
                height: 11,
                borderRadius: 99,
                background: "#d4d4d8",
              }}
            />
            <span
              style={{
                display: "flex",
                width: 11,
                height: 11,
                borderRadius: 99,
                background: "#d4d4d8",
              }}
            />
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              flex: 1,
              height: 30,
              marginLeft: 20,
              padding: "0 14px",
              borderRadius: 99,
              border: "1px solid #e4e4e7",
              background: "#ffffff",
              color: "#71717a",
              fontSize: 14,
            }}
          >
            {host}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flex: 1,
            flexDirection: "column",
            justifyContent: "space-between",
            padding: 56,
            background: "#09090b",
            color: "#fafafa",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 54,
                height: 54,
                border: "1px solid #3f3f46",
                color: "#fafafa",
              }}
            >
              <BrandMark width={34} height={34} />
            </div>
            <div
              style={{
                fontFamily: "GeistMono",
                fontSize: 16,
                letterSpacing: "0.2em",
                color: "#a1a1aa",
              }}
            >
              {brand}
            </div>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 18,
              maxWidth: 930,
            }}
          >
            <div
              style={{
                fontFamily: "GeistSans",
                fontWeight: 600,
                fontSize: 60,
                lineHeight: 1.05,
                letterSpacing: "-0.04em",
                textWrap: "balance",
              }}
            >
              {title}
            </div>
            {description && (
              <div
                style={{
                  fontFamily: "GeistMono",
                  fontSize: 24,
                  lineHeight: 1.3,
                  color: "#a1a1aa",
                  textWrap: "balance",
                }}
              >
                {description}
              </div>
            )}
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              paddingTop: 18,
              borderTop: "1px solid #27272a",
              fontFamily: "GeistMono",
              fontSize: 14,
              color: "#71717a",
            }}
          >
            <span>{brand} · 30°</span>
            <span>{host}</span>
          </div>
        </div>
      </div>
    </div>,
    {
      width: 1200,
      height: 630,
      fonts: [
        {
          name: "GeistSans",
          data: geistSemiBold,
          weight: 600,
        },
        {
          name: "GeistMono",
          data: geistMonoRegular,
          weight: 400,
        },
      ],
      headers: {
        "Cache-Control": "public, max-age=3600, s-maxage=31536000, immutable",
      },
    }
  )
}
