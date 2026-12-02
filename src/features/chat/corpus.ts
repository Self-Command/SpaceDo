import "server-only"

import { messages } from "@/i18n/messages"

import { FEATURES, type FeatureFlags } from "@/config/features"
import { BOOKMARKS } from "@/features/bookmark/data"
import { getAllDocs } from "@/features/doc/data/documents"
import { EXPERIENCES } from "@/features/portfolio/data/experiences"
import { PROJECTS } from "@/features/portfolio/data/projects"
import { USER } from "@/features/portfolio/data/user"
import type { User } from "@/features/portfolio/types/user"

import type { ChatLocale, CorpusEntry } from "./types"

const corpusCache = new Map<ChatLocale, CorpusEntry[]>()

type ProjectCopy = Record<string, { description: string }>

function projectCopy(locale: ChatLocale) {
  return messages[locale].portfolio.projects as ProjectCopy
}

function userCopy(locale: ChatLocale) {
  return messages[locale].portfolio.user
}

function experienceCopy(locale: ChatLocale) {
  return messages[locale].portfolio.experience.independent
}

function buildCorpus(locale: ChatLocale) {
  const user = userCopy(locale)
  const experience = experienceCopy(locale)
  const projects = projectCopy(locale)
  const entries: CorpusEntry[] = [
    {
      id: "profile",
      kind: "profile",
      title: USER.displayName,
      url: "/",
      keywords: [
        "about",
        "bio",
        "background",
        "关于",
        "介绍",
        ...USER.keywords,
      ],
      text: [
        `Name: ${USER.displayName}`,
        `Role: ${user.jobTitle}`,
        `Location: ${user.address}`,
        `Bio: ${user.bio}`,
        `About: ${user.about}`,
        `Taglines: ${user.tagline1} ${user.tagline2} ${user.tagline3}`,
      ].join("\n"),
      question: locale === "zh" ? "你是谁？" : "Who are you?",
    },
    {
      id: "experience:independent",
      kind: "experience",
      title: locale === "zh" ? "独立开发经历" : "Independent experience",
      url: "/#experience",
      keywords: [
        "experience",
        "work",
        "independent",
        "经历",
        "工作",
        "独立开发",
        ...EXPERIENCES.flatMap((item) =>
          item.positions.flatMap((position) =>
            (position.skills ?? []).filter(
              (skill): skill is string => typeof skill === "string"
            )
          )
        ),
      ],
      text: [
        `Company: ${EXPERIENCES[0]?.companyName ?? "Independent"}`,
        `Title: ${experience.positionTitle}`,
        `Location: ${experience.location} (${experience.locationType})`,
        `Employment: ${experience.employmentType}`,
        `Description: ${experience.description}`,
      ].join("\n"),
      question:
        locale === "zh"
          ? "你的独立开发经历是什么？"
          : "What is your independent developer experience?",
    },
    ...PROJECTS.map((project) => {
      const copy = projects[project.id]
      return {
        id: `project:${project.id}`,
        kind: "project" as const,
        title: project.title,
        url: "/#projects",
        keywords: [
          "project",
          "built",
          project.title,
          ...project.skills,
          ...(locale === "zh" ? ["项目", "作品"] : []),
        ],
        text: [
          `Project: ${project.title}`,
          `Period: ${project.period.start}${project.period.end ? ` – ${project.period.end}` : ""}`,
          `Skills: ${project.skills.join(", ")}`,
          `Link: ${project.link}`,
          `Description: ${copy?.description ?? project.description ?? ""}`,
        ].join("\n"),
        question:
          locale === "zh"
            ? `介绍一下 ${project.title}`
            : `Tell me about ${project.title}`,
      }
    }),
  ]

  if (FEATURES.bookmarks) {
    entries.push(
      ...BOOKMARKS.map((bookmark) => ({
        id: `bookmark:${bookmark.url}`,
        kind: "bookmark" as const,
        title: bookmark.title,
        url: "/bookmarks",
        keywords: [
          "bookmark",
          bookmark.category,
          bookmark.author ?? "",
          ...(locale === "zh" ? ["收藏", "推荐"] : []),
        ],
        text: [
          `Bookmark: ${bookmark.title}`,
          bookmark.author ? `Author: ${bookmark.author}` : "",
          bookmark.why ?? "",
          `URL: ${bookmark.url}`,
        ]
          .filter(Boolean)
          .join("\n"),
        question:
          locale === "zh"
            ? `为什么推荐 ${bookmark.title}？`
            : `Why do you recommend ${bookmark.title}?`,
      }))
    )
  }

  for (const doc of getAllDocs(locale)) {
    const category = doc.metadata.category
    if (category === "components" && !FEATURES.components) continue
    if (category === "blog" && !FEATURES.blog) continue
    if (category !== "components" && category !== "blog") continue

    const isComponent = category === "components"
    entries.push({
      id: `${isComponent ? "component" : "writing"}:${doc.slug}`,
      kind: isComponent ? "component" : "writing",
      title: doc.metadata.title,
      url: isComponent ? `/components/${doc.slug}` : `/blog/${doc.slug}`,
      keywords: [
        doc.metadata.title,
        doc.metadata.description,
        category,
        ...(locale === "zh" ? ["文档", "文章"] : ["doc", "writing"]),
      ],
      text: [
        `Title: ${doc.metadata.title}`,
        `Description: ${doc.metadata.description}`,
        doc.content,
      ].join("\n\n"),
      question:
        locale === "zh"
          ? `讲讲《${doc.metadata.title}》`
          : `Tell me about ${doc.metadata.title}`,
    })
  }

  return entries
}

export function getCorpus(
  locale: ChatLocale,
  context?: { features?: FeatureFlags; profile?: User }
) {
  const cached = corpusCache.get(locale)
  const entries = cached ?? buildCorpus(locale)
  if (!cached) corpusCache.set(locale, entries)
  if (!context) return entries

  const features = context.features ?? FEATURES
  return entries
    .filter((entry) => {
      if (entry.kind === "bookmark") return features.bookmarks
      if (entry.kind === "component") return features.components
      if (entry.kind === "writing") return features.blog
      return true
    })
    .map((entry) =>
      entry.kind === "profile" && context.profile
        ? {
            ...entry,
            title: context.profile.displayName,
            keywords: [
              "about",
              "bio",
              "background",
              "关于",
              "介绍",
              ...context.profile.keywords,
            ],
            text: [
              `Name: ${context.profile.displayName}`,
              `Role: ${context.profile.jobTitle}`,
              `Location: ${context.profile.address}`,
              `Bio: ${context.profile.bio}`,
              `About: ${context.profile.about}`,
              `Taglines: ${context.profile.taglines.join(" ")}`,
            ].join("\n"),
          }
        : entry
    )
}
