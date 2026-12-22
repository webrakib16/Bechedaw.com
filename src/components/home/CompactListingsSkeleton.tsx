import { Skeleton } from "@/components/ui/skeleton";

export default function CompactListingsSkeleton() {
  return (
    <section aria-hidden="true" className="bg-white py-10 sm:py-12">
      <div className="mx-auto w-full max-w-[1600px] px-5 sm:px-6 md:px-8 lg:px-12 2xl:px-16">
        <div className="flex items-center justify-between gap-4">
          <Skeleton className="h-7 w-44" />
          <Skeleton className="h-5 w-32" />
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {Array.from({ length: 5 }).map((_, index) => (
            <div
              key={index}
              className="rounded-2xl border border-brand-border/70 bg-white p-2.5"
            >
              <Skeleton className="aspect-square w-full rounded-xl" />
              <Skeleton className="mt-3 h-4 w-3/4" />
              <Skeleton className="mt-2 h-3 w-1/2" />
              <Skeleton className="mt-4 h-5 w-2/5" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
