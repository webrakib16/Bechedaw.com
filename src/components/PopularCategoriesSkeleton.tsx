import { Skeleton } from "@/components/ui/skeleton";

export default function PopularCategoriesSkeleton() {
  return (
    <section
      aria-hidden="true"
      className="bg-background py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto w-full max-w-[1600px] px-5 sm:px-6 md:px-8 lg:px-12 2xl:px-16">
        <Skeleton className="h-3 w-32" />
        <Skeleton className="mt-4 h-9 w-72 max-w-full" />
        <Skeleton className="mt-4 h-4 w-full max-w-xl" />
        <Skeleton className="mt-2 h-4 w-3/4 max-w-md" />

        <div className="mt-10 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-3 lg:gap-6">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="overflow-hidden rounded-2xl border border-brand-border/70 bg-white"
            >
              <Skeleton className="aspect-[4/3] w-full rounded-none" />
              <div className="p-4 sm:p-5">
                <Skeleton className="h-5 w-1/2" />
                <Skeleton className="mt-3 h-4 w-full" />
                <Skeleton className="mt-2 h-4 w-3/4" />
                <Skeleton className="mt-4 h-4 w-2/5" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
