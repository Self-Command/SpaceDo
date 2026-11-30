import type { User } from "@/features/portfolio/types/user"

export const USER: User = {
  firstName: "SpaceDo",
  lastName: "",
  displayName: "SpaceDo",
  username: "hualuo9700",
  gender: "male",
  pronouns: "",
  bio: "独立开发者，用 Agent 把想法编译成产品。",
  taglines: [
    "独立开发者。",
    "喜欢新奇，做些有趣的项目。",
    "把想法编译成能跑的东西。",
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
  about: `我是一名独立开发者。白天用 Agent 把想法编译成能跑的东西，晚上负责给编译不过的部分写注释——通常写着写着，注释就变成了更好的需求文档。

- **工具链**：重度使用各类 Agent 与 Harness 工具，习惯把「我要一个能……的东西」直接丢给模型，再用人类的固执把它从 80% 拽到 95%；剩下那 5% 叫体验，是我唯一不肯交给机器判断的部分。
- **项目观**：多数项目始于「这功能我自己要用」。写着写着发现别人也需要，就顺手开源；再写着写着发现只有我需要，就安静地归档。这是我的项目生命周期：稳定、可复现，且不需要向任何人解释。
- **审美**：喜欢新奇与探索，也喜欢在细节上钻牛角尖——一个 2px 的对齐能让我重写整个布局，然后说服自己这才是「正确的抽象」。
- **生活**：喜欢旅行，也喜欢记录。旅行是把世界 \`git clone\` 到身体里，记录是把经历 \`commit\` 下来；至于 \`push\` 到哪里，随缘。

如果这段文字读起来像 README，那是因为我确实把它当 README 写：欢迎 star，欢迎提 issue，但不保证按时 merge。
`,
  avatar: "/brand/avatar.png",
  avatarOutline: "/brand/avatar.png",
  avatarMonochrome: "/brand/avatar-monochrome.png",
  ogImage: "/brand/og.png",
  ogVideo: "",
  namePronunciationUrl: "",
  timeZone: "Asia/Shanghai",
  keywords: ["spacedo", "hualuo9700", "独立开发者", "indie developer"],
  dateCreated: "2026-11-30",
}
