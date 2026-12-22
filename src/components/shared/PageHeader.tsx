import type { ReactNode } from "react";
import BackButton from "./BackButton";

type PageHeaderProps = {
  eyebrow: string;
  title: string;
  description: string;
  showBack?: boolean;
  backHref?: string;
  backLabel?: string;
  children?: ReactNode;
};

export default function PageHeader({
  eyebrow,
  title,
  description,
  showBack = true,
  backHref = "/",
  backLabel = "Back",
  children,
}: PageHeaderProps) {
  return (
    <section className="border-b border-brand-border/70 bg-brand-cream py-10 sm:py-14">
      <div className="mx-auto w-full max-w-[1600px] px-5 sm:px-6 md:px-8 lg:px-12 2xl:px-16">
        {showBack ? (
          <div className="mb-5">
            <BackButton fallbackHref={backHref} label={backLabel} />
          </div>
        ) : null}

        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-brand-brown">
              {eyebrow}
            </p>
            <h1 className="mt-3 font-sans text-3xl font-extrabold leading-[1.1] tracking-[-0.035em] text-foreground sm:text-4xl lg:text-[2.75rem]">
              {title}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
              {description}
            </p>
          </div>
          {children ? <div className="shrink-0">{children}</div> : null}
        </div>
      </div>
    </section>
  );
}
