import Image from "next/image";
import { Quote, Star } from "lucide-react";
import Reveal from "@/components/shared/Reveal";
import { getTestimonials } from "@/services/testimonials.service";
import SectionHeading from "./SectionHeading";

export default async function Testimonials() {
  const testimonials = await getTestimonials();

  if (testimonials.length === 0) return null;

  return (
    <section className="bg-background py-16 sm:py-20 lg:py-24">
      <div className="mx-auto w-full max-w-[1600px] px-5 sm:px-6 md:px-8 lg:px-12 2xl:px-16">
        <Reveal>
          <SectionHeading
            eyebrow="Community voices"
            title="What Our Community Says"
            description="Real stories from buyers and sellers who make Bechedaw.com feel like a neighbourhood marketplace."
            align="center"
          />
        </Reveal>

        <div className="mt-10 grid gap-5 md:grid-cols-3 lg:gap-6">
          {testimonials.map((testimonial, index) => (
            <Reveal
              key={testimonial.id}
              delay={index * 0.06}
              className="h-full"
            >
              <figure className="flex h-full flex-col rounded-2xl border border-brand-border/80 bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-brand-orange/40 hover:shadow-[0_24px_45px_-30px_rgba(111,53,7,0.45)]">
                <div className="flex items-start justify-between gap-4">
                  <div
                    className="flex gap-0.5"
                    aria-label={`${testimonial.rating} out of 5 stars`}
                  >
                    {Array.from({ length: 5 }).map((_, starIndex) => (
                      <Star
                        key={starIndex}
                        aria-hidden="true"
                        className={
                          starIndex < testimonial.rating
                            ? "size-4 fill-brand-orange text-brand-orange"
                            : "size-4 fill-none text-brand-border"
                        }
                        strokeWidth={1.8}
                      />
                    ))}
                  </div>
                  <Quote
                    aria-hidden="true"
                    className="size-7 text-brand-orange/25"
                    strokeWidth={1.5}
                  />
                </div>

                <blockquote className="mt-4 flex-1 text-[0.95rem] leading-relaxed text-foreground/80">
                  &ldquo;{testimonial.comment}&rdquo;
                </blockquote>

                <figcaption className="mt-6 flex items-center gap-3 border-t border-brand-border/70 pt-5">
                  <Image
                    src={testimonial.avatar}
                    alt={testimonial.authorName}
                    width={44}
                    height={44}
                    className="size-11 rounded-full object-cover ring-2 ring-brand-border"
                  />
                  <span>
                    <span className="block text-sm font-bold text-foreground">
                      {testimonial.authorName}
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      {testimonial.authorLocation}
                    </span>
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
