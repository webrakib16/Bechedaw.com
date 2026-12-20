const numberFormatter = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 0,
});

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

/** Formats a BDT amount, e.g. 62000 -> "৳ 62,000". */
export function formatPrice(price: number) {
  return `৳ ${numberFormatter.format(price)}`;
}

/** Formats an ISO date string as "8 Dec 2026". */
export function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return dateFormatter.format(date);
}
