"use client";

import { useId, useState, type ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { ChartLine } from "lucide-react";
import { cn } from "@/lib/utils";
import { AdminPanelHeader, adminPanelClass } from "./AdminUi";

export type AdminTrendPoint = {
  year: number;
  month: number;
  value: number;
  secondary?: string;
};

const MONTH_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function monthLabel(month: number) {
  return MONTH_SHORT[Math.max(0, Math.min(11, month - 1))] ?? "—";
}

export function compactTaka(value: number) {
  if (value <= 0) return "৳ 0";
  if (value >= 1_000_000) {
    const n = value / 1_000_000;
    return `৳ ${n >= 10 ? n.toFixed(0) : n.toFixed(1).replace(/\.0$/, "")}M`;
  }
  if (value >= 1_000) {
    const n = value / 1_000;
    return `৳ ${n >= 100 ? n.toFixed(0) : n.toFixed(1).replace(/\.0$/, "")}K`;
  }
  return `৳ ${Math.round(value)}`;
}

export function compactCount(value: number) {
  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  }
  if (value >= 1_000) {
    return `${(value / 1_000).toFixed(1).replace(/\.0$/, "")}K`;
  }
  return `${Math.round(value)}`;
}

function niceMax(value: number) {
  if (value <= 0) return 4;
  if (value <= 10 && Number.isInteger(value)) return Math.max(1, Math.ceil(value));
  const power = Math.pow(10, Math.floor(Math.log10(value)));
  const normalized = value / power;
  const step =
    normalized <= 1
      ? 1
      : normalized <= 2
        ? 2
        : normalized <= 5
          ? 5
          : 10;
  return step * power;
}

type Point = { x: number; y: number };

function smoothPath(points: Point[]) {
  if (points.length === 0) return "";
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let path = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const tension = 0.18;
    const cp1x = p1.x + (p2.x - p0.x) * tension;
    const cp1y = p1.y + (p2.y - p0.y) * tension;
    const cp2x = p2.x - (p3.x - p1.x) * tension;
    const cp2y = p2.y - (p3.y - p1.y) * tension;
    path += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
  }
  return path;
}

export default function AdminTrendChart({
  title,
  subtitle,
  icon: Icon = ChartLine,
  data,
  formatValue,
  formatAxis,
  emptyTitle,
  emptyDescription,
  action,
  className,
}: {
  title: string;
  subtitle?: string;
  icon?: LucideIcon;
  data: AdminTrendPoint[];
  formatValue: (value: number) => string;
  formatAxis?: (value: number) => string;
  emptyTitle: string;
  emptyDescription: string;
  action?: ReactNode;
  className?: string;
}) {
  const gradientId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const [range, setRange] = useState<6 | 12>(12);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const sorted = [...(data ?? [])].sort(
    (a, b) => a.year - b.year || a.month - b.month
  );
  const rows = sorted.slice(-range);

  const width = 680;
  const height = 250;
  const pad = { left: 54, right: 18, top: 20, bottom: 36 };
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;
  const baseY = pad.top + innerH;
  const maxValue = Math.max(...rows.map((row) => row.value), 0);
  const yMax = niceMax(maxValue);
  const axisLabel = formatAxis ?? formatValue;

  const points: Point[] = rows.map((row, index) => {
    const x =
      rows.length <= 1
        ? pad.left + innerW / 2
        : pad.left + (index / (rows.length - 1)) * innerW;
    const y = baseY - (Math.max(0, row.value) / yMax) * innerH;
    return { x, y };
  });

  const linePath = smoothPath(points);
  const areaPath =
    points.length > 1
      ? `${linePath} L ${points[points.length - 1].x} ${baseY} L ${points[0].x} ${baseY} Z`
      : "";
  const yTicks = [0, 0.25, 0.5, 0.75, 1];
  const active = activeIndex !== null ? rows[activeIndex] : null;
  const activePoint = activeIndex !== null ? points[activeIndex] : null;

  return (
    <section className={cn(adminPanelClass, "min-w-0 p-5 sm:p-6", className)}>
      <AdminPanelHeader
        icon={Icon}
        title={title}
        subtitle={subtitle}
        action={
          <div className="flex flex-wrap items-center justify-end gap-2">
            {action}
            <select
              aria-label={`${title} period`}
              value={range}
              onChange={(event) =>
                setRange(Number(event.target.value) === 6 ? 6 : 12)
              }
              className="h-9 cursor-pointer rounded-xl border border-brand-border bg-white px-3 text-xs font-bold text-foreground outline-none transition-colors focus:border-brand-brown focus:ring-2 focus:ring-brand-orange/20"
            >
              <option value={6}>Last 6 Months</option>
              <option value={12}>Last 12 Months</option>
            </select>
          </div>
        }
      />

      {rows.length === 0 ? (
        <div className="mt-6 flex h-52 flex-col items-center justify-center rounded-xl border border-dashed border-brand-border bg-[#fffaf4] px-5 text-center">
          <ChartLine
            aria-hidden="true"
            className="size-7 text-brand-brown-dark/40"
          />
          <p className="mt-2 text-sm font-extrabold text-foreground">
            {emptyTitle}
          </p>
          <p className="mt-1 max-w-xs text-xs leading-relaxed text-muted-foreground">
            {emptyDescription}
          </p>
        </div>
      ) : (
        <div className="relative mt-4">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            role="img"
            aria-label={`${title} chart`}
            className="h-auto w-full overflow-visible"
          >
            <defs>
              <linearGradient
                id={gradientId}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop offset="0%" stopColor="#f28c18" stopOpacity="0.38" />
                <stop offset="65%" stopColor="#f28c18" stopOpacity="0.12" />
                <stop offset="100%" stopColor="#f28c18" stopOpacity="0" />
              </linearGradient>
            </defs>

            {yTicks.map((tick) => {
              const y = baseY - tick * innerH;
              return (
                <g key={tick}>
                  <line
                    x1={pad.left}
                    y1={y}
                    x2={width - pad.right}
                    y2={y}
                    stroke="#eadfd2"
                    strokeWidth="1"
                    strokeDasharray={tick === 0 ? undefined : "3 4"}
                  />
                  <text
                    x={pad.left - 10}
                    y={y + 3.5}
                    textAnchor="end"
                    className="fill-[#8a7868]"
                    fontSize="10.5"
                    fontWeight="600"
                  >
                    {axisLabel(yMax * tick)}
                  </text>
                </g>
              );
            })}

            {areaPath ? (
              <path d={areaPath} fill={`url(#${gradientId})`} />
            ) : null}

            {linePath ? (
              <path
                d={linePath}
                fill="none"
                stroke="#c96c12"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ) : null}

            {rows.map((row, index) => {
              const point = points[index];
              const isActive = activeIndex === index;
              return (
                <g key={`${row.year}-${row.month}`}>
                  <circle
                    cx={point.x}
                    cy={point.y}
                    r={isActive ? 5.5 : 3.8}
                    fill="#fffdfa"
                    stroke={isActive ? "#f28c18" : "#c96c12"}
                    strokeWidth={isActive ? 3 : 2.2}
                  />
                  <circle
                    cx={point.x}
                    cy={point.y}
                    r="12"
                    fill="transparent"
                    onMouseEnter={() => setActiveIndex(index)}
                    onMouseLeave={() => setActiveIndex(null)}
                  >
                    <title>
                      {`${monthLabel(row.month)} ${row.year}: ${formatValue(
                        row.value
                      )}${row.secondary ? ` (${row.secondary})` : ""}`}
                    </title>
                  </circle>
                  {range <= 6 ||
                  index % 2 === 0 ||
                  index === rows.length - 1 ? (
                    <text
                      x={point.x}
                      y={baseY + 20}
                      textAnchor="middle"
                      className="fill-[#8a7868]"
                      fontSize="10.5"
                      fontWeight="600"
                    >
                      {monthLabel(row.month)} {String(row.year).slice(-2)}
                    </text>
                  ) : null}
                </g>
              );
            })}

            {active && activePoint ? (
              <g
                pointerEvents="none"
                transform={`translate(${Math.min(
                  Math.max(activePoint.x, pad.left + 66),
                  width - pad.right - 66
                )}, ${Math.max(activePoint.y - 54, 2)})`}
              >
                <rect
                  x="-66"
                  y="0"
                  width="132"
                  height="42"
                  rx="9"
                  fill="#241b16"
                  opacity="0.94"
                />
                <text
                  x="0"
                  y="17"
                  textAnchor="middle"
                  fill="#fff9f2"
                  fontSize="11.5"
                  fontWeight="700"
                >
                  {formatValue(active.value)}
                </text>
                <text
                  x="0"
                  y="32"
                  textAnchor="middle"
                  fill="#e8d8c8"
                  fontSize="9.5"
                  fontWeight="600"
                >
                  {monthLabel(active.month)} {active.year}
                  {active.secondary ? ` • ${active.secondary}` : ""}
                </text>
              </g>
            ) : null}
          </svg>
        </div>
      )}
    </section>
  );
}
