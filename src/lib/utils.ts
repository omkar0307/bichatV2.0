import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatNumber(value: number): string {
  if (Math.abs(value) >= 1_000_000) {
    return (value / 1_000_000).toFixed(1) + "M";
  }
  if (Math.abs(value) >= 1_000) {
    return (value / 1_000).toFixed(1) + "K";
  }
  return value.toLocaleString();
}

export function formatCurrency(value: number, compact: boolean = false): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    notation: compact ? "compact" : "standard",
    minimumFractionDigits: 0,
    maximumFractionDigits: compact ? 1 : 0,
  }).format(value);
}

export function formatCompactNumber(value: number, isMoneyVal: boolean = false): string {
  const formatted = new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 2
  }).format(value);
  return isMoneyVal ? `$${formatted}` : formatted;
}

export function formatLabel(key: string): string {
  if (!key) return "";
  return key.charAt(0).toUpperCase() + key.slice(1).replace(/_/g, ' ');
}

export function isMoney(keyName: string): boolean {
  if (!keyName) return false;
  const lower = keyName.toLowerCase();
  return lower.includes("revenue") || lower.includes("cost") || lower.includes("price") || lower.includes("spend") || lower.includes("budget") || lower.includes("amount") || lower.includes("margin") || lower.includes("sales");
}

export function generateId(): string {
  return crypto.randomUUID().replace(/-/g, "");
}
