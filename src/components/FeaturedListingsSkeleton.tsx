import { Skeleton } from "@/components/ui/skeleton";

export default function FeaturedListingsSkeleton() {
  return (
    <section
      aria-hidden="true"
      className="border-y border-brand-border/60 bg-white py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto w-full max-w-[1600px] px-5 sm:px-6 md:px-8 lg:px-12 2xl:px-16">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Skeleton className="h-3 w-40" />
            <Skeleton className="mt-4 h-9 w-72 max-w-full" />
            <Skeleton className="mt-4 h-4 w-full max-w-md" />
          </div>
          <Skeleton className="h-11 w-44 rounded-xl" />
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="overflow-hidden rounded-2xl border border-brand-border/70 bg-white"
            >
              <Skeleton className="aspect-[4/3] w-full rounded-none" />
              <div className="p-5">
                <Skeleton className="h-4 w-20 rounded-full" />
                <Skeleton className="mt-3 h-5 w-4/5" />
                <Skeleton className="mt-2 h-5 w-3/5" />
                <Skeleton className="mt-3 h-4 w-full" />
                <Skeleton className="mt-2 h-4 w-2/3" />
                <Skeleton className="mt-5 h-7 w-28" />
                <Skeleton className="mt-4 h-11 w-full rounded-xl" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
