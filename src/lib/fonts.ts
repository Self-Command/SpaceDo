import localFont from "next/font/local"
import { GeistSans } from "geist/font/sans"
import { GeistSerif } from "geist/font/serif"

import { cn } from "@/lib/utils"

const fontSans = GeistSans

const fontSerif = GeistSerif

const fontMono = localFont({
  src: "../assets/fonts/PaperMono[wght].woff2",
  display: "swap",
  variable: "--font-paper-mono",
})

// Only the iPod uses it, so it loads on demand instead of on every page.
const fontChicagoKare = localFont({
  src: "../assets/fonts/ChicagoKare-Regular.woff2",
  weight: "400",
  display: "block",
  preload: false,
  variable: "--font-chicago-kare",
})

export const fontVariables = cn(
  fontSans.variable,
  fontMono.variable,
  fontSerif.variable,
  fontChicagoKare.variable,
  "[--font-sans:var(--font-geist-sans),'PingFang_SC','Hiragino_Sans_GB','Microsoft_YaHei','Noto_Sans_CJK_SC','Source_Han_Sans_SC',sans-serif]",
  "[--font-serif:var(--font-geist-serif),'PingFang_SC','Hiragino_Sans_GB','Microsoft_YaHei','Noto_Sans_CJK_SC','Source_Han_Sans_SC',serif]",
  "[--font-mono:var(--font-paper-mono),'PingFang_SC','Hiragino_Sans_GB','Microsoft_YaHei','Noto_Sans_CJK_SC','Source_Han_Sans_SC',monospace]",
  // The margin notes use a system handwriting face so the repo ships no
  // third-party script font.
  "[--font-handwritten:'Segoe_Script','Bradley_Hand',cursive]"
)
