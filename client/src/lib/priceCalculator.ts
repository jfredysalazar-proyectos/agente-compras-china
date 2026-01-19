/**
 * Client-side price calculation utilities
 * Mirrors the server-side calculations for immediate UI feedback
 */

export interface PriceCalculationInput {
  priceCny: number;
  cnyToUsdRate: number;
  shippingCostCny: number;
  commissionPercentage: number;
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

export function convertCnyToUsd(amountCny: number, exchangeRate: number): number {
  return Number((amountCny * exchangeRate).toFixed(2));
}

export function calculateCommission(priceCny: number, commissionPercentage: number): number {
  return Number(((priceCny * commissionPercentage) / 100).toFixed(2));
}

export function calculateFinalPrice(input: PriceCalculationInput): PriceCalculationResult {
  const { priceCny, cnyToUsdRate, shippingCostCny, commissionPercentage } = input;

  const priceUsd = convertCnyToUsd(priceCny, cnyToUsdRate);
  const shippingCostUsd = convertCnyToUsd(shippingCostCny, cnyToUsdRate);
  const commissionAmountCny = calculateCommission(priceCny, commissionPercentage);
  const commissionAmountUsd = convertCnyToUsd(commissionAmountCny, cnyToUsdRate);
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
