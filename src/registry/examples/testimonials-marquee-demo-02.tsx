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

export default function TestimonialsMarqueeDemo2() {
  return (
    <div className="w-full space-y-4 bg-background [&_.rfm-initial-child-container]:items-stretch! [&_.rfm-marquee]:items-stretch!">
      {[TESTIMONIALS_1, TESTIMONIALS_2].map((list, index) => (
        <Marquee key={index} className="border-y border-line">
          <MarqueeFade side="left" />
          <MarqueeFade side="right" />

          <MarqueeContent direction={index % 2 === 1 ? "right" : "left"}>
            {list.map((item) => (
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
      ))}
    </div>
  )
}

// Demo avatars only. Replace them with your own URLs.
const TESTIMONIALS_1 = [
  {
    authorAvatar: "/brand/avatar.png",
    authorName: "Lena Fischer",
    authorTagline: "UI Designer",
    url: "https://x.com/example/status/7",
    quote: "The spacing system is consistent from card to card.",
  },
  {
    authorAvatar: "/brand/avatar.png",
    authorName: "Omar Haddad",
    authorTagline: "Software Engineer",
    url: "https://x.com/example/status/8",
    quote: "No layout shift when the marquee loops.",
  },
  {
    authorAvatar: "/brand/avatar.png",
    authorName: "Nora Alvarez",
    authorTagline: "Design Engineer",
    url: "https://x.com/example/status/9",
    quote: "I changed one variable and the whole theme updated.",
  },
  {
    authorAvatar: "/brand/avatar.png",
    authorName: "Ethan Brooks",
    authorTagline: "Frontend Engineer",
    url: "https://x.com/example/status/10",
    quote: "Works in Safari without a polyfill.",
  },
  {
    authorAvatar: "/brand/avatar.png",
    authorName: "Aiko Tanaka",
    authorTagline: "Product Designer",
    url: "https://x.com/example/status/11",
    quote: "The hover states feel considered.",
  },
  {
    authorAvatar: "/brand/avatar.png",
    authorName: "Marcus Weber",
    authorTagline: "Tech Lead",
    url: "https://x.com/example/status/12",
    quote: "We use these cards on our team page.",
  },
]

const TESTIMONIALS_2 = [
  {
    authorAvatar: "/brand/avatar.png",
    authorName: "Sofia Rossi",
    authorTagline: "Product Designer",
    url: "https://x.com/example/status/13",
    quote: "It reads well on small screens too.",
  },
  {
    authorAvatar: "/brand/avatar.png",
    authorName: "Liam Carter",
    authorTagline: "Software Engineer",
    url: "https://x.com/example/status/14",
    quote: "Typed props and no runtime surprises.",
  },
  {
    authorAvatar: "/brand/avatar.png",
    authorName: "Hana Kim",
    authorTagline: "Frontend Engineer",
    url: "https://x.com/example/status/15",
    quote: "The code is easy to trim down for our needs.",
  },
  {
    authorAvatar: "/brand/avatar.png",
    authorName: "Noah Bennett",
    authorTagline: "Design Lead",
    url: "https://x.com/example/status/16",
    quote: "Consistent focus states across every block.",
  },
  {
    authorAvatar: "/brand/avatar.png",
    authorName: "Alex Chen",
    authorTagline: "Frontend Engineer",
    url: "https://x.com/example/status/17",
    quote: "I learned Tailwind patterns just by reading it.",
  },
  {
    authorAvatar: "/brand/avatar.png",
    authorName: "Priya Nair",
    authorTagline: "Design Lead",
    url: "https://x.com/example/status/18",
    quote: "Finally a template that does not fight customization.",
  },
]
