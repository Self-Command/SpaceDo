import {
  Alex_Brush,
  Allura,
  Bricolage_Grotesque,
  Caveat,
  Dancing_Script,
  Great_Vibes,
  Instrument_Serif,
  Inter,
  JetBrains_Mono,
  Kalam,
  Ma_Shan_Zheng,
  Manrope,
  Monoton,
  Mrs_Saint_Delafield,
  Playfair_Display,
  Space_Grotesk,
  Space_Mono,
  Syne,
} from "next/font/google"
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

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
  preload: false,
})

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
  preload: false,
})

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
  preload: false,
})

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
  display: "swap",
  preload: false,
})

const instrumentSerif = Instrument_Serif({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-instrument-serif",
  display: "swap",
  preload: false,
})

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
  preload: false,
})

const syne = Syne({
  subsets: ["latin"],
  variable: "--font-syne",
  display: "swap",
  preload: false,
})

const monoton = Monoton({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-monoton",
  display: "swap",
  preload: false,
})

const jetBrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
  preload: false,
})

const spaceMono = Space_Mono({
  weight: ["400", "700"],
  subsets: ["latin"],
  variable: "--font-space-mono",
  display: "swap",
  preload: false,
})

const caveat = Caveat({
  subsets: ["latin"],
  variable: "--font-caveat",
  display: "swap",
  preload: false,
})

const dancingScript = Dancing_Script({
  subsets: ["latin"],
  variable: "--font-dancing-script",
  display: "swap",
  preload: false,
})

const greatVibes = Great_Vibes({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-great-vibes",
  display: "swap",
  preload: false,
})

const allura = Allura({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-allura",
  display: "swap",
  preload: false,
})

const mrsSaintDelafield = Mrs_Saint_Delafield({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-mrs-saint-delafield",
  display: "swap",
  preload: false,
})

const alexBrush = Alex_Brush({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-alex-brush",
  display: "swap",
  preload: false,
})

const kalam = Kalam({
  weight: ["300", "400", "700"],
  subsets: ["latin"],
  variable: "--font-kalam",
  display: "swap",
  preload: false,
})

const maShanZheng = Ma_Shan_Zheng({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-ma-shan-zheng",
  display: "swap",
  preload: false,
})

export const fontVariables = cn(
  fontSans.variable,
  fontMono.variable,
  fontSerif.variable,
  fontChicagoKare.variable,
  inter.variable,
  manrope.variable,
  spaceGrotesk.variable,
  bricolage.variable,
  instrumentSerif.variable,
  playfair.variable,
  syne.variable,
  monoton.variable,
  jetBrainsMono.variable,
  spaceMono.variable,
  caveat.variable,
  dancingScript.variable,
  greatVibes.variable,
  allura.variable,
  mrsSaintDelafield.variable,
  alexBrush.variable,
  kalam.variable,
  maShanZheng.variable,
  "[--font-sans:var(--font-geist-sans),'PingFang_SC','Hiragino_Sans_GB','Noto_Sans_CJK_SC','Source_Han_Sans_SC',sans-serif]",
  "[--font-serif:var(--font-geist-serif),'PingFang_SC','Hiragino_Sans_GB','Noto_Sans_CJK_SC','Source_Han_Sans_SC',serif]",
  "[--font-mono:var(--font-paper-mono),'PingFang_SC','Hiragino_Sans_GB','Noto_Sans_CJK_SC','Source_Han_Sans_SC',monospace]",
  "[--font-display:var(--font-geist-sans),'PingFang_SC','Hiragino_Sans_GB','Noto_Sans_CJK_SC','Source_Han_Sans_SC',sans-serif]",
  "[--font-logo:var(--font-geist-sans),'PingFang_SC','Hiragino_Sans_GB','Noto_Sans_CJK_SC','Source_Han_Sans_SC',sans-serif]",
  // The margin notes use a system handwriting face so the repo ships no
  // third-party script font.
  "[--font-system-handwriting:'Segoe_Script','Bradley_Hand',cursive]",
  "[--font-handwritten:var(--font-system-handwriting)]"
)
