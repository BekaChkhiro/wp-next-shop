export function formatPrice(price: number | string, currency = "GEL"): string {
  const numericPrice = typeof price === "string" ? parseFloat(price) : price;

  // Manual formatting to ensure consistent output across server and client
  // This avoids hydration mismatches from Intl.NumberFormat locale differences
  const formatted = numericPrice.toFixed(2).replace(".", ",");

  // Georgian Lari symbol
  if (currency === "GEL") {
    return `${formatted} ₾`;
  }

  return `${formatted} ${currency}`;
}

export function formatDate(date: string | Date): string {
  const d = typeof date === "string" ? new Date(date) : date;

  return new Intl.DateTimeFormat("ka-GE", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(d);
}
