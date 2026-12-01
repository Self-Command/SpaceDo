import { messages } from "@/i18n/messages"
import { describe, expect, it } from "vitest"

import type { PostDetail } from "@/features/blog/types"
import { EXPERIENCES } from "@/features/portfolio/data/experiences"
import { PROJECTS } from "@/features/portfolio/data/projects"
import type {
  ExperienceData,
  ProfileData,
  ProjectData,
} from "@/features/portfolio/data/types"

import {
  fallbackProfile,
  mapExperienceOverview,
  mapExperiences,
  mapPostDetail,
  mapProfile,
  mapProjects,
} from "./db-mappers"

const zh = messages.zh.portfolio.user

const profile: ProfileData = {
  firstName: "BY9700",
  lastName: "",
  displayName: "BY9700",
  username: "hualuo9700",
  jobTitle: zh.jobTitle,
  taglines: [zh.tagline1, zh.tagline2, zh.tagline3],
  about: zh.about,
  location: zh.address,
  email: "hualuo9700@gmail.com",
  phone: "",
  timeZone: "Asia/Shanghai",
  avatarUrl: null,
  ogImageUrl: null,
  keywords: ["spacedo"],
  createdAt: "2026-11-30T00:00:00.000Z",
}

describe("database content mappers", () => {
  it("keeps the seeded profile bilingual until a field is edited", () => {
    const en = mapProfile(profile, "en", fallbackProfile)
    const chinese = mapProfile(profile, "zh", fallbackProfile)

    expect(en.about).toBe(messages.en.portfolio.user.about)
    expect(en.address).toBe(messages.en.portfolio.user.address)
    expect(en.jobTitle).toBe(messages.en.portfolio.user.jobTitle)
    expect(chinese.about).toBe(zh.about)
  })

  it("uses edited database values instead of localized seed copy", () => {
    const edited = {
      ...profile,
      jobTitle: "Founder",
      about: "A new database bio.",
    }

    expect(mapProfile(edited, "zh", fallbackProfile).jobTitle).toBe("Founder")
    expect(mapProfile(edited, "en", fallbackProfile).about).toBe(
      "A new database bio."
    )
  })

  it("maps normalized career and project periods", () => {
    const experience: ExperienceData = {
      id: "company",
      seedKey: null,
      companyName: "Independent",
      companyWebsite: "https://example.com",
      logoUrl: null,
      location: "Shanghai",
      locationType: "Remote",
      positions: [
        {
          id: "position",
          seedKey: null,
          title: "Developer",
          employmentType: "Self-employed",
          startDate: "2024-05",
          endDate: null,
          description: "Built things.",
          skills: ["TypeScript"],
          icon: "code",
          isExpanded: true,
          showInOverview: true,
        },
      ],
    }
    const project: ProjectData = {
      id: "project",
      seedKey: null,
      title: "SpaceDo",
      url: "https://example.com",
      startDate: "2026-11",
      endDate: "2026-12",
      description: "A site.",
      skills: ["Next.js"],
      icon: { slug: null, mediaKey: null },
      isExpanded: true,
    }

    expect(
      mapExperiences([experience])[0]?.positions[0]?.employmentPeriod
    ).toEqual({ start: "05.2024", end: undefined })
    expect(mapProjects([project])[0]?.period).toEqual({
      start: "Nov 01, 2026",
      end: "Dec 01, 2026",
    })
  })

  it("keeps stable seed ids when localized content was not edited", () => {
    const seedExperience = EXPERIENCES[0]!
    const seedPosition = seedExperience.positions[0]!
    const experience: ExperienceData = {
      id: "database-experience-id",
      seedKey: seedExperience.id,
      companyName: seedExperience.companyName,
      companyWebsite: seedExperience.companyWebsite ?? "",
      logoUrl: null,
      location: seedExperience.location ?? "",
      locationType: seedExperience.locationType ?? "",
      positions: [
        {
          id: "database-position-id",
          seedKey: seedPosition.id,
          title: seedPosition.title,
          employmentType: seedPosition.employmentType ?? "",
          startDate: "2024-05",
          endDate: null,
          description: seedPosition.description ?? "",
          skills: seedPosition.skills ?? [],
          icon: "code",
          isExpanded: true,
          showInOverview: true,
        },
      ],
    }

    const mapped = mapExperiences([experience], "en")[0]!

    expect(mapped.id).toBe(seedExperience.id)
    expect(mapped.positions[0]?.id).toBe(seedPosition.id)
    expect(mapped.positions[0]?.showInOverview).toBe(true)
    expect(mapped.location).toBe(
      messages.en.portfolio.experience.independent.location
    )

    experience.positions[0]!.description = "An edited database description."

    const edited = mapExperiences([experience], "en")[0]!

    expect(edited.positions[0]?.id).toBe(seedPosition.id)
    expect(edited.positions[0]?.title).toBe(
      messages.en.portfolio.experience.independent.positionTitle
    )
    expect(edited.positions[0]?.description).toBe(
      "An edited database description."
    )
    expect(edited.location).toBe(
      messages.en.portfolio.experience.independent.location
    )
  })

  it("keeps stable seed project ids until the localized description changes", () => {
    const seedProject = PROJECTS[0]!
    const project: ProjectData = {
      id: "database-project-id",
      seedKey: seedProject.id,
      title: seedProject.title,
      url: seedProject.link,
      startDate: "2026-11",
      endDate: "2026-12",
      description: seedProject.description ?? "",
      skills: seedProject.skills,
      icon: { slug: null, mediaKey: null },
      isExpanded: true,
    }

    const mapped = mapProjects([project], "en")[0]!

    expect(mapped.id).toBe(seedProject.id)
    expect(mapped.description).toBe(
      messages.en.portfolio.projects[
        seedProject.id as keyof typeof messages.en.portfolio.projects
      ].description
    )

    project.description = "An edited database description."

    const edited = mapProjects([project], "en")[0]!

    expect(edited.id).toBe(seedProject.id)
    expect(edited.description).toBe("An edited database description.")
  })

  it("keeps seed localization after a company or project display name is edited", () => {
    const seedExperience = EXPERIENCES[0]!
    const seedPosition = seedExperience.positions[0]!
    const experience: ExperienceData = {
      id: "database-experience-id",
      seedKey: seedExperience.id,
      companyName: "Renamed Company",
      companyWebsite: seedExperience.companyWebsite ?? "",
      logoUrl: null,
      location: seedExperience.location ?? "",
      locationType: seedExperience.locationType ?? "",
      positions: [
        {
          id: "database-position-id",
          seedKey: seedPosition.id,
          title: seedPosition.title,
          employmentType: seedPosition.employmentType ?? "",
          startDate: "2024-05",
          endDate: null,
          description: seedPosition.description ?? "",
          skills: seedPosition.skills ?? [],
          icon: "code",
          isExpanded: true,
          showInOverview: true,
        },
      ],
    }
    const seedProject = PROJECTS[0]!
    const project: ProjectData = {
      id: "database-project-id",
      seedKey: seedProject.id,
      title: "Renamed Project",
      url: seedProject.link,
      startDate: "2026-11",
      endDate: "2026-12",
      description: seedProject.description ?? "",
      skills: seedProject.skills,
      icon: { slug: null, mediaKey: null },
      isExpanded: true,
    }

    const mappedExperience = mapExperiences([experience], "en")[0]!
    expect(mappedExperience.id).toBe(seedExperience.id)
    expect(mappedExperience.companyName).toBe("Renamed Company")
    expect(mappedExperience.location).toBe(
      messages.en.portfolio.experience.independent.location
    )
    expect(mappedExperience.positions[0]?.id).toBe(seedPosition.id)
    expect(mappedExperience.positions[0]?.title).toBe(
      messages.en.portfolio.experience.independent.positionTitle
    )

    const mappedProject = mapProjects([project], "en")[0]!
    expect(mappedProject.id).toBe(seedProject.id)
    expect(mappedProject.title).toBe("Renamed Project")
    expect(mappedProject.description).toBe(
      messages.en.portfolio.projects[
        seedProject.id as keyof typeof messages.en.portfolio.projects
      ].description
    )
  })

  it("excludes overview positions explicitly turned off", () => {
    const experience: ExperienceData = {
      id: "company",
      seedKey: null,
      companyName: "Independent",
      companyWebsite: "",
      logoUrl: null,
      location: "",
      locationType: "",
      positions: [
        {
          id: "shown",
          seedKey: null,
          title: "Shown",
          employmentType: "",
          startDate: "2024-01",
          endDate: null,
          description: "",
          skills: [],
          icon: "code",
          isExpanded: false,
          showInOverview: true,
        },
        {
          id: "hidden",
          seedKey: null,
          title: "Hidden",
          employmentType: "",
          startDate: "2024-01",
          endDate: null,
          description: "",
          skills: [],
          icon: "code",
          isExpanded: false,
          showInOverview: false,
        },
      ],
    }

    expect(mapExperienceOverview([experience])).toEqual([
      {
        title: "Shown",
        company: "Independent",
        website: "",
        experienceId: "company",
      },
    ])
  })

  it("returns no overview jobs when every position is hidden", () => {
    const experience: ExperienceData = {
      id: "company",
      seedKey: null,
      companyName: "Independent",
      companyWebsite: "",
      logoUrl: null,
      location: "",
      locationType: "",
      positions: [
        {
          id: "hidden",
          seedKey: null,
          title: "Hidden",
          employmentType: "",
          startDate: "2024-01",
          endDate: null,
          description: "",
          skills: [],
          icon: "code",
          isExpanded: false,
          showInOverview: false,
        },
      ],
    }

    expect(mapExperienceOverview([experience])).toEqual([])
  })

  it("maps a published post with its Markdown body", () => {
    const post: PostDetail = {
      id: "post",
      locale: "zh",
      slug: "hello",
      title: "Hello",
      description: "Intro",
      summary: "Intro",
      coverUrl: null,
      publishedAt: "2026-12-01",
      updatedAt: "2026-12-01T00:00:00.000Z",
      pinned: true,
      content: "# Hello",
      coverWidth: null,
      coverHeight: null,
      translations: [{ locale: "zh", slug: "hello" }],
    }

    const doc = mapPostDetail(post)

    expect(doc.content).toBe("# Hello")
    expect(doc.metadata.pinned).toBe(true)
    expect(doc.metadata.createdAt).toBe("2026-12-01")
  })
})
