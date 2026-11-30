import { GlowCard, GlowCardGrid } from "@/registry/components/glow-card-grid"

export default function Team01() {
  return (
    <div className="container px-4 py-8">
      <GlowCardGrid className="lg:grid-cols-4">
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
]
