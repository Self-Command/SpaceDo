import type { User } from "@/features/portfolio/types/user"

export const USER: User = {
  firstName: "Viliel",
  lastName: "",
  displayName: "Viliel",
  username: "viliel",
  gender: "male",
  pronouns: "",
  bio: "独立开发者，喜欢把想法做成能跑的东西。",
  taglines: [
    "独立开发者。",
    "喜欢新奇，做些有趣的项目。",
    "把想法做成能跑的东西。",
  ],
  address: "上海，中国",
  phoneNumberB64: "",
  emailB64: "aHVhbHVvOTcwMEBnbWFpbC5jb20=", // hualuo9700@gmail.com
  website: "https://example.com",
  jobTitle: "独立开发者",
  jobs: [
    {
      title: "独立开发者",
      company: "Independent",
      website: "https://example.com",
    },
  ],
  about: `我是一名独立开发者，日常重度使用各类 Agent 工具，把想法快速做成能运行的东西。

- 喜欢新奇与探索，热衷做一些有趣、独特的项目。
- 做项目多半是为了解决自己的需求，顺带也能帮到别人。
- 喜欢旅行，也喜欢记录生活。
`,
  avatar: "/brand/avatar.png",
  avatarOutline: "/brand/avatar.png",
  avatarMonochrome: "/brand/avatar-monochrome.png",
  ogImage: "/brand/og.png",
  ogVideo: "",
  namePronunciationUrl: "",
  timeZone: "Asia/Shanghai",
  keywords: ["viliel", "独立开发者", "indie developer"],
  dateCreated: "2026-11-30",
}
