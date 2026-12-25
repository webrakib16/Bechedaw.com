type BarItem = {
  label: string;
  value: number;
  displayValue?: string;
};

type SimpleBarChartProps = {
  title: string;
  subtitle?: string;
  data: BarItem[];
  barColor?: string;
};

/**
 * Simple responsive bar chart built with plain HTML & Tailwind.
 * Easy to understand and zero extra charting library needed.
 */
export default function SimpleBarChart({
  title,
  subtitle,
  data,
  barColor = "bg-brand-brown-dark",
}: SimpleBarChartProps) {
  const maxValue = Math.max(...data.map((item) => item.value), 1);

  return (
    <div className="rounded-2xl border border-brand-border/80 bg-white p-5 sm:p-6">
      <div className="mb-6">
        <h3 className="text-base font-extrabold tracking-[-0.02em] text-foreground">
          {title}
        </h3>
        {subtitle ? (
          <p className="mt-1 text-xs text-muted-foreground">{subtitle}</p>
        ) : null}
      </div>

      <div className="flex h-48 items-end gap-3 sm:gap-4">
        {data.map((item) => {
          const heightPercent = Math.max(8, Math.round((item.value / maxValue) * 100));
          return (
            <div
              key={item.label}
              className="flex h-full flex-1 flex-col items-center justify-end gap-2"
            >
              <span className="text-[0.68rem] font-bold text-muted-foreground">
                {item.displayValue ?? item.value}
              </span>
              <div className="flex w-full max-w-[3.25rem] flex-1 items-end rounded-xl bg-secondary/70 p-1">
                <div
                  className={`w-full rounded-lg transition-all duration-500 ${barColor}`}
                  style={{ height: `${heightPercent}%` }}
                />
              </div>
              <span className="text-xs font-bold text-foreground/80">
                {item.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
