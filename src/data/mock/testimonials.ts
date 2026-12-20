import type { Testimonial } from "@/types";

export const mockTestimonials: Testimonial[] = [
  {
    id: "tst-farzana-rahman",
    authorName: "Farzana Rahman",
    authorLocation: "Dhanmondi, Dhaka",
    avatar:
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&h=200&crop=faces&q=80",
    rating: 5,
    comment:
      "I found a barely used bookshelf for less than half the store price. The seller was verified, the condition matched the photos, and the whole handover took one afternoon.",
    isSample: true,
  },
  {
    id: "tst-mahmudul-hasan",
    authorName: "Mahmudul Hasan",
    authorLocation: "Uttara, Dhaka",
    avatar:
      "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=200&h=200&crop=faces&q=80",
    rating: 5,
    comment:
      "Listed my old bicycle on Saturday and it was sold by Monday. The moderation step made the buyer trust the listing right away — no endless back-and-forth messages.",
    isSample: true,
  },
  {
    id: "tst-rumana-karim",
    authorName: "Rumana Karim",
    authorLocation: "Chattogram",
    avatar:
      "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=200&h=200&crop=faces&q=80",
    rating: 4,
    comment:
      "It feels much safer than random social media groups. Every listing I viewed was reviewed, and reading honest community reviews helped me pick the right seller.",
    isSample: true,
  },
];
