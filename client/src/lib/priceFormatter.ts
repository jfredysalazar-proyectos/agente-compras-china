/**
 * Price formatting utilities for the frontend
 */

export function formatPrice(amount: number, currency: "USD" | "CNY" = "USD"): string {
  const symbol = currency === "USD" ? "$" : "¥";
  return `${symbol}${amount.toFixed(2)}`;
}

export function formatCurrency(amount: number, currency: "USD" | "CNY" = "USD"): string {
  const formatter = new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: currency === "USD" ? "USD" : "CNY",
  });
  return formatter.format(amount);
}

export function formatNumber(num: number): string {
  return num.toLocaleString("es-ES");
}
