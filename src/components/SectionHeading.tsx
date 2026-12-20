import { cn } from "@/lib/utils";

type SectionHeadingProps = {
  eyebrow: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  tone?: "light" | "dark";
};

export default function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  tone = "light",
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        "max-w-2xl",
        align === "center" && "mx-auto text-center"
      )}
    >
      <p
        className={cn(
          "text-xs font-extrabold uppercase tracking-[0.18em]",
          tone === "dark" ? "text-brand-orange" : "text-brand-brown"
        )}
      >
        {eyebrow}
      </p>
      <h2
        className={cn(
          "text-balance mt-3 font-sans text-3xl font-extrabold leading-[1.1] tracking-[-0.035em] sm:text-4xl",
          tone === "dark" ? "text-white" : "text-foreground"
        )}
      >
        {title}
      </h2>
      {description ? (
        <p
          className={cn(
            "mt-4 text-base leading-relaxed sm:text-lg",
            tone === "dark" ? "text-white/70" : "text-muted-foreground"
          )}
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}
