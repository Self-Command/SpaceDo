import {
  Marquee,
  MarqueeContent,
  MarqueeFade,
  MarqueeItem,
} from "@/components/kibo-ui/marquee"
import {
  Testimonial,
  TestimonialAuthor,
  TestimonialAuthorName,
  TestimonialAuthorTagline,
  TestimonialAvatar,
  TestimonialAvatarImg,
  TestimonialAvatarRing,
  TestimonialQuote,
} from "@/registry/components/testimonial"

export default function TestimonialsMarqueeDemo() {
  return (
    <div className="w-full bg-background">
      <Marquee
        data-slot="marquee"
        className="border-y border-line [&_.rfm-initial-child-container]:items-stretch! [&_.rfm-marquee]:items-stretch!"
      >
        <MarqueeFade side="left" />
        <MarqueeFade side="right" />

        <MarqueeContent>
          {TESTIMONIALS.map((item) => (
            <MarqueeItem
              key={item.url}
              className="mx-0 h-full w-xs border-r border-line"
            >
              <a
                className="block h-full transition-[background-color] ease-out hover:bg-accent/20"
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Testimonial>
                  <TestimonialQuote className="font-serif">
                    <p>{item.quote}</p>
                  </TestimonialQuote>

                  <TestimonialAuthor>
                    <TestimonialAvatar>
                      <TestimonialAvatarImg src={item.authorAvatar} />
                      <TestimonialAvatarRing />
                    </TestimonialAvatar>

                    <TestimonialAuthorName>
                      {item.authorName}
                    </TestimonialAuthorName>

                    <TestimonialAuthorTagline>
                      {item.authorTagline}
                    </TestimonialAuthorTagline>
                  </TestimonialAuthor>
                </Testimonial>
              </a>
            </MarqueeItem>
          ))}
        </MarqueeContent>
      </Marquee>
    </div>
  )
}

// Demo avatars only. Replace them with your own URLs.
const TESTIMONIALS = [
  {
    authorAvatar: "/brand/avatar.png",
    authorName: "Alex Chen",
    authorTagline: "Frontend Engineer",
    url: "https://x.com/example/status/1",
    quote: "The blocks are small enough to read and complete enough to ship.",
  },
  {
    authorAvatar: "/brand/avatar.png",
    authorName: "Priya Nair",
    authorTagline: "Design Lead",
    url: "https://x.com/example/status/2",
    quote: "Everything lines up with our design tokens.",
  },
  {
    authorAvatar: "/brand/avatar.png",
    authorName: "Sam Ortiz",
    authorTagline: "Product Designer",
    url: "https://x.com/example/status/3",
    quote: "The defaults are good, so the demos look finished.",
  },
  {
    authorAvatar: "/brand/avatar.png",
    authorName: "Jordan Lee",
    authorTagline: "Staff Engineer",
    url: "https://x.com/example/status/4",
    quote: "Copying a block into a client project takes minutes.",
  },
  {
    authorAvatar: "/brand/avatar.png",
    authorName: "Maya Thompson",
    authorTagline: "Engineering Manager",
    url: "https://x.com/example/status/5",
    quote: "Clear docs and no hidden dependencies.",
  },
  {
    authorAvatar: "/brand/avatar.png",
    authorName: "Daniel Park",
    authorTagline: "Developer Advocate",
    url: "https://x.com/example/status/6",
    quote: "The examples run against the current release.",
  },
]
