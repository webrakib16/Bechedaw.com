import type { LucideIcon } from "lucide-react";
import { Flame, Sparkles, Tag, Store } from "lucide-react";

export type BannerSlide = {
  id: string;
  eyebrow: string;
  icon: LucideIcon;
  titleLead: string;
  titleHighlight: string;
  titleTail?: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  trustNote: string;
  chips: string[];
  productTag: string;
  productTagTone: "gold" | "light" | "hot";
  mainProduct: {
    src: string;
    alt: string;
    name: string;
    price: string;
  };
  floatingProduct: {
    src: string;
    alt: string;
    name: string;
    price: string;
    label: string;
  };
  callout: {
    title: string;
    subtitle: string;
  };
  glowClassName: string;
  accentClassName: string;
};

export const bannerSlides: BannerSlide[] = [
  {
    id: "exclusive-deals",
    eyebrow: "Exclusive Deals & Discounts",
    icon: Tag,
    titleLead: "Pre-loved quality,",
    titleHighlight: "exclusively priced.",
    description:
      "Save more on verified pre-owned favourites. Limited-time marketplace deals across electronics, fashion and home essentials — every item checked before it goes live.",
    ctaLabel: "Shop Exclusive Deals",
    ctaHref: "/browse?sort=popular",
    trustNote: "Verified listings · Secure Stripe checkout",
    chips: ["Limited-time price drops", "Admin-approved items"],
    productTag: "Deal of the week",
    productTagTone: "hot",
    mainProduct: {
      src: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1200&q=80",
      alt: "Sony WH-1000XM4 wireless over-ear headphones",
      name: "Sony WH-1000XM4 Headphones",
      price: "৳18,500",
    },
    floatingProduct: {
      src: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=640&q=80",
      alt: "Nike Air Max sneakers in red",
      name: "Nike Air Max 270",
      price: "৳8,500",
      label: "Fashion deal",
    },
    callout: {
      title: "Save more today",
      subtitle: "Exclusive marketplace pricing",
    },
    glowClassName:
      "from-[#e6c88f]/25 via-[#b98543]/10 to-transparent",
    accentClassName: "text-[#e9c98f]",
  },
  {
    id: "sponsored-featured",
    eyebrow: "Sponsored & Featured Products",
    icon: Sparkles,
    titleLead: "Spotlight on",
    titleHighlight: "standout finds.",
    description:
      "Discover sponsored products and hand-picked listings from our featured sellers. Quality-checked tech, collectibles and everyday upgrades — all in one curated edit.",
    ctaLabel: "Explore Featured Picks",
    ctaHref: "/browse?sort=popular",
    trustNote: "Featured sellers · Verified accounts",
    chips: ["Featured seller: TechHub BD", "Hand-picked by Bechedaw"],
    productTag: "Sponsored spotlight",
    productTagTone: "gold",
    mainProduct: {
      src: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=1200&q=80",
      alt: "Apple MacBook Air M1 laptop on a desk",
      name: "Apple MacBook Air M1 (2020)",
      price: "৳78,000",
    },
    floatingProduct: {
      src: "https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=640&q=80",
      alt: "Samsung Galaxy smartwatch with a dark strap",
      name: "Samsung Galaxy Watch 6",
      price: "৳16,500",
      label: "Featured pick",
    },
    callout: {
      title: "Verified seller",
      subtitle: "TechHub BD · Dhaka",
    },
    glowClassName:
      "from-[#f0d9ae]/25 via-[#a87a4a]/10 to-transparent",
    accentClassName: "text-[#f0d9ae]",
  },
  {
    id: "hot-trending",
    eyebrow: "Hot & Trending Products",
    icon: Flame,
    titleLead: "What everyone's",
    titleHighlight: "watching right now.",
    description:
      "From next-gen gaming to cameras, instruments and home upgrades — explore the most sought-after products trending across Bechedaw.com this week.",
    ctaLabel: "See What's Trending",
    ctaHref: "/browse?sort=popular",
    trustNote: "Most-viewed listings · Updated daily",
    chips: ["Trending across 12 categories", "Popular with buyers"],
    productTag: "Trending #1",
    productTagTone: "hot",
    mainProduct: {
      src: "https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?auto=format&fit=crop&w=1200&q=80",
      alt: "White PlayStation 5 DualSense wireless controller",
      name: "Sony PlayStation 5 Slim",
      price: "৳65,000",
    },
    floatingProduct: {
      src: "https://images.unsplash.com/photo-1511379938547-c1f69419868d?auto=format&fit=crop&w=640&q=80",
      alt: "Yamaha acoustic guitar in a warm-toned room",
      name: "Yamaha F310 Acoustic Guitar",
      price: "৳12,500",
      label: "Rising fast",
    },
    callout: {
      title: "Hot this week",
      subtitle: "Gaming, music & cameras",
    },
    glowClassName:
      "from-[#e08a2b]/25 via-[#b8641f]/10 to-transparent",
    accentClassName: "text-[#f2c58c]",
  },
  {
    id: "sell-pre-owned",
    eyebrow: "Sell Your Pre-Owned Products",
    icon: Store,
    titleLead: "Your pre-loved gear",
    titleHighlight: "deserves a second chapter.",
    description:
      "Turn things you no longer use into cash. List your pre-owned products for free, reach verified buyers across Bangladesh and get paid through secure Stripe checkout.",
    ctaLabel: "Start Selling",
    ctaHref: "/sign-up?role=sell",
    trustNote: "Free to list · Admin-reviewed · Secure payments",
    chips: ["Create a listing in minutes", "Buyers across Bangladesh"],
    productTag: "Seller spotlight",
    productTagTone: "light",
    mainProduct: {
      src: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1200&q=80",
      alt: "Canon mirrorless camera with lens on a wooden surface",
      name: "Canon EOS M50 Mirrorless",
      price: "৳48,000",
    },
    floatingProduct: {
      src: "https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=640&q=80",
      alt: "Lightweight road bicycle indoors",
      name: "Giant Talon 3 Mountain Bike",
      price: "৳42,000",
      label: "Live listing",
    },
    callout: {
      title: "Listed in minutes",
      subtitle: "Reach verified buyers nationwide",
    },
    glowClassName:
      "from-[#d9b26f]/25 via-[#8f6b3f]/10 to-transparent",
    accentClassName: "text-[#ecd4a4]",
  },
];
