import type { User } from "@/features/portfolio/types/user"

/**
 * Placeholder identity. Replace every value here with your own; the rest of the
 * site reads this object, so most branding changes happen in this one file.
 */
export const USER: User = {
  firstName: "Your",
  lastName: "Name",
  displayName: "Your Name",
  username: "yourname",
  gender: "male",
  pronouns: "he/him",
  bio: "Your one-line bio goes here.",
  taglines: ["Your one-line bio goes here.", "Your role.", "Your company."],
  address: "Your City, Your Country",
  phoneNumberB64: "",
  emailB64: "eW91QGV4YW1wbGUuY29t", // you@example.com, base64 encoded
  website: "https://example.com",
  jobTitle: "Your role",
  jobs: [],
  about: `- Write a short paragraph about yourself here.
- Add a second line if you want one.
`,
  avatar: "/brand/avatar.png",
  avatarOutline: "/brand/avatar.png",
  avatarMonochrome: "/brand/avatar-monochrome.png",
  ogImage: "/brand/og.png",
  ogVideo: "",
  namePronunciationUrl: "",
  timeZone: "Asia/Shanghai",
  keywords: ["your name", "yourname"],
  dateCreated: "2026-11-30",
}
