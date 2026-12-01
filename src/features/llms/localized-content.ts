import "server-only"

import { messages } from "@/i18n/messages"
import { localizedPath } from "@/i18n/metadata"
import type { AppLocale } from "@/i18n/routing"
import { format } from "date-fns"

import { blockCategories } from "@/config/registry"
import { SITE_INFO } from "@/config/site"
import { compareBlocksByCreatedAtDesc } from "@/lib/blocks"
import { blocks } from "@/registry/blocks/_registry"
import {
  getPublicBlogPosts,
  getPublicBookmarks,
  getPublicContentSnapshot,
  getPublicProfile,
} from "@/features/content/public-content"
import { CRAFTS } from "@/features/craft/data"
import { getAllDocs, getComponentDocs } from "@/features/doc/data/documents"
import { getSiteSeo } from "@/features/page-text/data/queries"
import { RECOGNITION } from "@/features/portfolio/data/recognition"

type Copy = (typeof messages)["en"]

function copyFor(locale: AppLocale): Copy {
  return messages[locale]
}

function absolute(locale: AppLocale, path: string) {
  return `${SITE_INFO.url}${localizedPath(locale, path)}`
}

export async function getAboutMarkdown(locale: AppLocale) {
  const [profile, social] = await Promise.all([
    getPublicProfile(locale),
    getPublicContentSnapshot(locale),
  ])

  return `# ${locale === "zh" ? "关于" : "About"}

${profile.about.trim()}

## ${locale === "zh" ? "个人信息" : "Profile"}

- ${locale === "zh" ? "姓名" : "Name"}: ${profile.displayName}
- ${locale === "zh" ? "地点" : "Location"}: ${profile.address}
- ${locale === "zh" ? "身份" : "Role"}: ${profile.jobTitle}
- ${locale === "zh" ? "网站" : "Website"}: ${absolute(locale, "/")}

## ${locale === "zh" ? "社交链接" : "Social links"}

${social.socialLinks.map((item) => `- [${item.platform}](${item.url})`).join("\n")}

## ${locale === "zh" ? "技术栈" : "Tech stack"}

${social.techStack.map((item) => `- [${item.title}](${item.href})`).join("\n")}
`
}

export async function getProjectsMarkdown(locale: AppLocale) {
  const copy = copyFor(locale)
  const title = locale === "zh" ? "项目" : "Projects"
  const { projects } = await getPublicContentSnapshot(locale)

  return `# ${title}

${projects
  .map((project) => {
    const description =
      copy.portfolio.projects[
        project.id as keyof typeof copy.portfolio.projects
      ]?.description ?? project.description

    return `## ${project.title}

${description}

- ${locale === "zh" ? "时间" : "Period"}: ${project.period.start} – ${project.period.end ?? (locale === "zh" ? "至今" : "Present")}
- ${locale === "zh" ? "技术" : "Stack"}: ${project.skills.join(", ")}
- ${locale === "zh" ? "链接" : "Link"}: ${project.link}`
  })
  .join("\n\n")}
`
}

export async function getExperienceMarkdown(locale: AppLocale) {
  const copy = copyFor(locale)
  const title = locale === "zh" ? "经历" : "Experience"
  const { experiences } = await getPublicContentSnapshot(locale)

  return `# ${title}

${experiences
  .map((experience) => {
    const metadata =
      copy.portfolio.experience[
        experience.id as keyof typeof copy.portfolio.experience
      ]

    return `## ${experience.companyName}

${experience.positions
  .map(
    (position) =>
      `### ${metadata?.positionTitle ?? position.title}

${metadata?.description ?? position.description ?? ""}

- ${locale === "zh" ? "时间" : "Period"}: ${position.employmentPeriod.start} – ${position.employmentPeriod.end ?? (locale === "zh" ? "至今" : "Present")}
- ${locale === "zh" ? "技能" : "Skills"}: ${position.skills?.join(", ") ?? ""}`
  )
  .join("\n\n")}`
  })
  .join("\n\n")}
`
}

export async function getEducationMarkdown(locale: AppLocale) {
  const { education } = await getPublicContentSnapshot(locale)

  return `# ${locale === "zh" ? "教育" : "Education"}

${education.length > 0 ? education.map((item) => `- ${item.school}`).join("\n") : locale === "zh" ? "暂无教育记录。" : "No education entries yet."}
`
}

export function getRecognitionMarkdown(locale: AppLocale) {
  return `# ${locale === "zh" ? "荣誉" : "Recognition"}

${RECOGNITION.length > 0 ? RECOGNITION.map((item) => `- ${item.key}`).join("\n") : locale === "zh" ? "暂无荣誉记录。" : "No recognition entries yet."}
`
}

export function getCraftMarkdown(locale: AppLocale) {
  const intro =
    locale === "zh"
      ? "界面、动效与交互实验。"
      : "Interface and interaction experiments."

  return `# ${locale === "zh" ? "作品流" : "Craft"}

> ${intro}

${CRAFTS.length > 0 ? CRAFTS.map((item) => `- ${item.description} (${item.createdAt})`).join("\n") : locale === "zh" ? "暂无已发布作品。" : "No published craft entries yet."}
`
}

export async function getBlogMarkdown(locale: AppLocale) {
  const posts = (await getPublicBlogPosts(locale)).sort(
    (a, b) =>
      new Date(b.metadata.createdAt).getTime() -
      new Date(a.metadata.createdAt).getTime()
  )
  const site = await getSiteSeo(locale).catch(() => null)
  const intro =
    site?.blogMdIntro ||
    (locale === "zh"
      ? "故事、里程碑，以及一路学到的事。"
      : "Stories, milestones, and things I learn along the way.")

  return `# ${locale === "zh" ? "博客" : "Blog"}

> ${intro}

${posts.length > 0 ? posts.map((post) => `- [${post.metadata.title}](${absolute(locale, `/blog/${post.slug}.md`)}) (${format(new Date(post.metadata.createdAt), "yyyy-MM-dd")}): ${post.metadata.description}`).join("\n") : locale === "zh" ? "暂无文章。" : "No posts yet."}
`
}

export async function getBookmarksMarkdown(locale: AppLocale) {
  const bookmarks = await getPublicBookmarks(locale)
  const site = await getSiteSeo(locale).catch(() => null)
  const intro =
    site?.bookmarksMdIntro ||
    (locale === "zh"
      ? "精选文章、课程、书籍与参考资料。"
      : "Hand-picked articles, courses, books, and references.")

  return `# ${locale === "zh" ? "收藏" : "Bookmarks"}

> ${intro}

${bookmarks.length > 0 ? bookmarks.map((item) => `- [${item.title}](${item.url})`).join("\n") : locale === "zh" ? "暂无收藏。" : "No bookmarks yet."}
`
}

export function getBlocksMarkdown(locale: AppLocale) {
  const copy = copyFor(locale).blocks
  const sections = blockCategories
    .map((category) => {
      const items = blocks
        .filter(
          (block) =>
            block.type === "registry:block" &&
            block.categories?.includes(category.name)
        )
        .sort(compareBlocksByCreatedAtDesc)

      return { category, items }
    })
    .filter(({ items }) => items.length > 0)

  return `# ${copy.page.title}

> ${copy.page.description}

${sections
  .map(
    ({
      category,
      items,
    }) => `## ${copy.categories[category.name as keyof typeof copy.categories] ?? category.title}

${items
  .map((item) => {
    const itemCopy = copy.items[item.name as keyof typeof copy.items] ?? item
    return `- [${itemCopy.title}](${absolute(locale, `/blocks/${category.name}/${item.name}`)}): ${itemCopy.description}`
  })
  .join("\n")}`
  )
  .join("\n\n")}
`
}

export function getComponentsMarkdown(locale: AppLocale) {
  const docs = getComponentDocs(locale)

  return `# ${locale === "zh" ? "组件" : "Components"}

${docs.length > 0 ? docs.map((doc) => `- [${doc.metadata.title}](${absolute(locale, `/components/${doc.slug}.md`)}): ${doc.metadata.description}`).join("\n") : locale === "zh" ? "暂无组件文档。" : "No component docs available."}
`
}

export async function getLlmsIndex(locale: AppLocale) {
  const [profile, site] = await Promise.all([
    getPublicProfile(locale),
    getSiteSeo(locale).catch(() => null),
  ])
  const sourceName = SITE_INFO.name
  const links = [
    [locale === "zh" ? "关于" : "About", "/about.md"],
    [locale === "zh" ? "经历" : "Experience", "/experience.md"],
    [locale === "zh" ? "教育" : "Education", "/education.md"],
    [locale === "zh" ? "项目" : "Projects", "/projects.md"],
    [locale === "zh" ? "荣誉" : "Recognition", "/recognition.md"],
    [locale === "zh" ? "作品流" : "Craft", "/craft.md"],
    [locale === "zh" ? "博客" : "Blog", "/blog.md"],
    [locale === "zh" ? "收藏" : "Bookmarks", "/bookmarks.md"],
    [locale === "zh" ? "区块库" : "Blocks", "/blocks.md"],
    [locale === "zh" ? "统计" : "Stats", "/stats"],
    [locale === "zh" ? "简历" : "Resume", "/resume"],
    [locale === "zh" ? "问答" : "Chat", "/chat"],
  ]

  return `# ${sourceName}

> ${site?.llmsIntro || profile.bio}

${links.map(([label, path]) => `- [${label}](${absolute(locale, path)}): ${label}`).join("\n")}
`
}

export function getNotFoundMarkdown(locale: AppLocale) {
  return `# 404

${locale === "zh" ? "页面不存在。返回首页：" : "Page not found. Go home:"} ${absolute(locale, "/")}
`
}

export function getAllLocalizedDocs(locale: AppLocale) {
  return getAllDocs(locale).map((doc) => ({
    ...doc,
    metadata: {
      ...doc.metadata,
      language: locale === "zh" ? "zh-CN" : "en",
    },
  }))
}
