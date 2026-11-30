import { GlowCard, GlowCardGrid } from "@/registry/components/glow-card-grid"

export default function GlowCardGridDemo() {
  return (
    <div className="w-full p-4">
      <GlowCardGrid>
        {CARDS.map((card) => (
          <GlowCard
            key={card.name}
            name={card.name}
            handle={card.handle}
            avatar={card.avatar}
          />
        ))}
      </GlowCardGrid>
    </div>
  )
}

// Demo avatars only. Replace them with your own URLs.
const CARDS = [
  {
    name: "Alex Chen",
    handle: "@example",
    avatar: "/brand/avatar.png",
  },
  {
    name: "Priya Nair",
    handle: "@example",
    avatar: "/brand/avatar.png",
  },
  {
    name: "Sam Ortiz",
    handle: "@example",
    avatar: "/brand/avatar.png",
  },
  {
    name: "Jordan Lee",
    handle: "@example",
    avatar: "/brand/avatar.png",
  },
  {
    name: "Maya Thompson",
    handle: "@example",
    avatar: "/brand/avatar.png",
  },
  {
    name: "Daniel Park",
    handle: "@example",
    avatar: "/brand/avatar.png",
  },
]
