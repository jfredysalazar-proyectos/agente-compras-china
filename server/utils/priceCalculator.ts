/**
 * Price calculation utilities for the shopping agent platform
 * Handles currency conversion, shipping costs, commissions, and final pricing
 */

export interface PriceCalculationInput {
  priceCny: number; // Original price in CNY
  cnyToUsdRate: number; // Exchange rate
  shippingCostCny: number; // Shipping cost within China in CNY
  commissionPercentage: number; // Commission percentage (0-100)
}

export interface PriceCalculationResult {
  priceCny: number;
  priceUsd: number;
  shippingCostCny: number;
  shippingCostUsd: number;
  commissionAmount: number;
  commissionAmountUsd: number;
  subtotalUsd: number;
  finalPriceUsd: number;
}

/**
 * Convert CNY to USD using provided exchange rate
 */
export function convertCnyToUsd(amountCny: number, exchangeRate: number): number {
  return Number((amountCny * exchangeRate).toFixed(2));
}

/**
 * Calculate commission amount based on product price and commission percentage
 */
export function calculateCommission(
  priceCny: number,
  commissionPercentage: number
): number {
  return Number(((priceCny * commissionPercentage) / 100).toFixed(2));
}

/**
 * Calculate complete pricing breakdown for a product
 */
export function calculateFinalPrice(input: PriceCalculationInput): PriceCalculationResult {
  const {
    priceCny,
    cnyToUsdRate,
    shippingCostCny,
    commissionPercentage,
  } = input;

  // Convert prices to USD
  const priceUsd = convertCnyToUsd(priceCny, cnyToUsdRate);
  const shippingCostUsd = convertCnyToUsd(shippingCostCny, cnyToUsdRate);

  // Calculate commission in CNY and USD
  const commissionAmountCny = calculateCommission(priceCny, commissionPercentage);
  const commissionAmountUsd = convertCnyToUsd(commissionAmountCny, cnyToUsdRate);

  // Calculate subtotal and final price
  const subtotalUsd = priceUsd + shippingCostUsd;
  const finalPriceUsd = subtotalUsd + commissionAmountUsd;

  return {
    priceCny: Number(priceCny.toFixed(2)),
    priceUsd,
    shippingCostCny: Number(shippingCostCny.toFixed(2)),
    shippingCostUsd,
    commissionAmount: commissionAmountCny,
    commissionAmountUsd,
    subtotalUsd: Number(subtotalUsd.toFixed(2)),
    finalPriceUsd: Number(finalPriceUsd.toFixed(2)),
  };
}

/**
 * Format price for display with currency symbol
 */
export function formatPrice(amount: number, currency: "USD" | "CNY" = "USD"): string {
  const symbol = currency === "USD" ? "$" : "¥";
  return `${symbol}${amount.toFixed(2)}`;
}

/**
 * Calculate bulk pricing for multiple products
 */
export function calculateBulkPricing(
  products: Array<{ priceCny: number; quantity?: number }>,
  input: Omit<PriceCalculationInput, "priceCny">
): PriceCalculationResult[] {
  return products.map((product) => {
    const totalPrice = product.priceCny * (product.quantity || 1);
    return calculateFinalPrice({
      ...input,
      priceCny: totalPrice,
    });
  });
}
