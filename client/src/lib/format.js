export const CATEGORIES = [
  "Packaging",
  "Electronics",
  "Apparel",
  "Home & Kitchen",
  "Beauty",
  "Office",
  "Other",
];

const money = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" });
const number = new Intl.NumberFormat("en-GB");

export const formatMoney = (value) => money.format(Number(value) || 0);
export const formatNumber = (value) => number.format(Number(value) || 0);

export function formatDateTime(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export const STATUS_LABELS = { in: "In stock", low: "Low stock", out: "Out of stock" };
