import { Skeleton } from "@/components/ui/skeleton";

export default function TestimonialsSkeleton() {
  return (
    <section aria-hidden="true" className="bg-background py-16 sm:py-20 lg:py-24">
      <div className="mx-auto w-full max-w-[1600px] px-5 sm:px-6 md:px-8 lg:px-12 2xl:px-16">
        <div className="mx-auto max-w-2xl text-center">
          <Skeleton className="mx-auto h-3 w-36" />
          <Skeleton className="mx-auto mt-4 h-9 w-80 max-w-full" />
          <Skeleton className="mx-auto mt-4 h-4 w-full max-w-lg" />
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-3 lg:gap-6">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="rounded-2xl border border-brand-border/70 bg-white p-6"
            >
              <Skeleton className="h-4 w-24" />
              <Skeleton className="mt-5 h-4 w-full" />
              <Skeleton className="mt-2 h-4 w-full" />
              <Skeleton className="mt-2 h-4 w-4/5" />
              <div className="mt-6 flex items-center gap-3 border-t border-brand-border/70 pt-5">
                <Skeleton className="size-11 rounded-full" />
                <div className="flex-1">
                  <Skeleton className="h-4 w-28" />
                  <Skeleton className="mt-2 h-3 w-20" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
