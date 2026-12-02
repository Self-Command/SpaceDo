import enA11y from "./messages/en/a11y.json"
import enAdmin from "./messages/en/admin.json"
import enBlocks from "./messages/en/blocks.json"
import enBlog from "./messages/en/blog.json"
import enBookmarks from "./messages/en/bookmarks.json"
import enChat from "./messages/en/chat.json"
import enCommon from "./messages/en/common.json"
import enComponentsUi from "./messages/en/components-ui.json"
import enCraft from "./messages/en/craft.json"
import enCustomRegistry from "./messages/en/custom-registry.json"
import enErrors from "./messages/en/errors.json"
import enFooter from "./messages/en/footer.json"
import enHome from "./messages/en/home.json"
import enInsights from "./messages/en/insights.json"
import enMetadata from "./messages/en/metadata.json"
import enNav from "./messages/en/nav.json"
import enPortfolio from "./messages/en/portfolio.json"
import enResume from "./messages/en/resume.json"
import enSound from "./messages/en/sound.json"
import enTestimonials from "./messages/en/testimonials.json"
import enTimeline from "./messages/en/timeline.json"
import enWakatime from "./messages/en/wakatime.json"
import zhA11y from "./messages/zh/a11y.json"
import zhAdmin from "./messages/zh/admin.json"
import zhBlocks from "./messages/zh/blocks.json"
import zhBlog from "./messages/zh/blog.json"
import zhBookmarks from "./messages/zh/bookmarks.json"
import zhChat from "./messages/zh/chat.json"
import zhCommon from "./messages/zh/common.json"
import zhComponentsUi from "./messages/zh/components-ui.json"
import zhCraft from "./messages/zh/craft.json"
import zhCustomRegistry from "./messages/zh/custom-registry.json"
import zhErrors from "./messages/zh/errors.json"
import zhFooter from "./messages/zh/footer.json"
import zhHome from "./messages/zh/home.json"
import zhInsights from "./messages/zh/insights.json"
import zhMetadata from "./messages/zh/metadata.json"
import zhNav from "./messages/zh/nav.json"
import zhPortfolio from "./messages/zh/portfolio.json"
import zhResume from "./messages/zh/resume.json"
import zhSound from "./messages/zh/sound.json"
import zhTestimonials from "./messages/zh/testimonials.json"
import zhTimeline from "./messages/zh/timeline.json"
import zhWakatime from "./messages/zh/wakatime.json"

export const messages = {
  zh: {
    common: zhCommon,
    componentsUi: zhComponentsUi,
    nav: zhNav,
    footer: zhFooter,
    home: zhHome,
    portfolio: zhPortfolio,
    blocks: zhBlocks,
    craft: zhCraft,
    customRegistry: zhCustomRegistry,
    blog: zhBlog,
    bookmarks: zhBookmarks,
    insights: zhInsights,
    testimonials: zhTestimonials,
    timeline: zhTimeline,
    metadata: zhMetadata,
    errors: zhErrors,
    a11y: zhA11y,
    sound: zhSound,
    wakatime: zhWakatime,
    resume: zhResume,
    chat: zhChat,
    admin: zhAdmin,
  },
  en: {
    common: enCommon,
    componentsUi: enComponentsUi,
    nav: enNav,
    footer: enFooter,
    home: enHome,
    portfolio: enPortfolio,
    blocks: enBlocks,
    craft: enCraft,
    customRegistry: enCustomRegistry,
    blog: enBlog,
    bookmarks: enBookmarks,
    insights: enInsights,
    testimonials: enTestimonials,
    timeline: enTimeline,
    metadata: enMetadata,
    errors: enErrors,
    a11y: enA11y,
    sound: enSound,
    wakatime: enWakatime,
    resume: enResume,
    chat: enChat,
    admin: enAdmin,
  },
} as const

export type MessageLocale = keyof typeof messages

export function getMessages(locale: MessageLocale) {
  return messages[locale]
}
