import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import Reveal from "@/components/shared/Reveal";
import { getPopularCategories } from "@/services/categories.service";
import SectionHeading from "./SectionHeading";

export default async function PopularCategories() {
  const categories = await getPopularCategories();

  return (
    <section className="bg-background py-16 sm:py-20 lg:py-24">
      <div className="mx-auto w-full max-w-[1600px] px-5 sm:px-6 md:px-8 lg:px-12 2xl:px-16">
        <Reveal>
          <SectionHeading
            eyebrow="Shop by category"
            title="Popular Categories"
            description="From everyday electronics to statement furniture — explore the categories our community buys and sells the most."
          />
        </Reveal>

        <div className="mt-10 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-3 lg:gap-6">
          {categories.map((category, index) => (
            <Reveal
              key={category.id}
              delay={(index % 3) * 0.05}
              className="h-full"
            >
              <Link
                href={`/browse?category=${category.slug}`}
                className="group flex h-full flex-col overflow-hidden rounded-2xl border border-brand-border/80 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-brand-orange/40 hover:shadow-[0_24px_45px_-30px_rgba(111,53,7,0.55)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-secondary">
                  <Image
                    src={category.image}
                    alt={`${category.name} category`}
                    fill
                    sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 50vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-white/90 text-brand-brown-dark shadow-sm backdrop-blur-sm transition-colors group-hover:bg-brand-brown-dark group-hover:text-white">
                    <ArrowUpRight
                      aria-hidden="true"
                      className="size-4"
                      strokeWidth={2.4}
                    />
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-4 sm:p-5">
                  <h3 className="text-base font-extrabold tracking-[-0.02em] text-foreground sm:text-lg">
                    {category.name}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                    {category.description}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-brand-brown-dark">
                    Browse category
                    <ArrowUpRight
                      aria-hidden="true"
                      className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    />
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
