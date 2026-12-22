import { Skeleton } from "@/components/ui/skeleton";

export default function PopularCategoriesSkeleton() {
  return (
    <section aria-hidden="true" className="bg-white py-12 sm:py-16">
      <div className="mx-auto w-full max-w-[1600px] px-5 sm:px-6 md:px-8 lg:px-12 2xl:px-16">
        <div className="flex items-center justify-between gap-4">
          <Skeleton className="h-7 w-48" />
          <Skeleton className="h-5 w-36" />
        </div>

        <div className="mt-7 grid grid-cols-3 gap-x-4 gap-y-6 sm:grid-cols-4 md:grid-cols-6">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="flex flex-col items-center gap-3">
              <Skeleton className="size-20 rounded-full sm:size-24" />
              <Skeleton className="h-4 w-20" />
            </div>
          ))}
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-36 w-full rounded-2xl" />
          ))}
        </div>
      </div>
    </section>
  );
}
