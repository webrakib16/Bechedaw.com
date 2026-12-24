export type BannerSlide = {
  id: string;
  label: string;
  title: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  image: {
    src: string;
    alt: string;
  };
};

export const bannerSlides: BannerSlide[] = [
  {
    id: "exclusive-deals",
    label: "Exclusive Deals & Discounts",
    title: "Pre-loved quality, exclusively priced.",
    description:
      "Save on verified electronics, fashion, and home essentials with limited-time deals checked before going live.",
    ctaLabel: "Shop Deals",
    ctaHref: "/browse?sort=popular",
    image: {
      src: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1400&q=85",
      alt: "Sony WH-1000XM4 wireless over-ear headphones",
    },
  },
  {
    id: "sponsored-featured",
    label: "Sponsored & Featured Products",
    title: "Spotlight on standout finds.",
    description:
      "Explore hand-picked listings and featured electronics from verified sellers across Bechedaw.com.",
    ctaLabel: "Explore Featured",
    ctaHref: "/browse?sort=popular",
    image: {
      src: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=1400&q=85",
      alt: "Apple MacBook Air laptop",
    },
  },
  {
    id: "hot-trending",
    label: "Hot & Trending Products",
    title: "What everyone is watching right now.",
    description:
      "Discover the most sought-after gaming consoles, audio gear, and everyday upgrades trending this week.",
    ctaLabel: "See Trending",
    ctaHref: "/browse?sort=popular",
    image: {
      src: "https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?auto=format&fit=crop&w=1400&q=85",
      alt: "PlayStation 5 wireless controller",
    },
  },
  {
    id: "sell-pre-owned",
    label: "Sell Your Pre-Owned Products",
    title: "Your pre-loved gear deserves a second chapter.",
    description:
      "List items you no longer use in minutes, reach buyers across Bangladesh, and get paid securely via Stripe.",
    ctaLabel: "Start Selling",
    ctaHref: "/sign-up?role=sell",
    image: {
      src: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1400&q=85",
      alt: "Mirrorless camera with lens on a dark surface",
    },
  },
];
