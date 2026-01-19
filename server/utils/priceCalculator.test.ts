import { describe, expect, it } from "vitest";
import {
  calculateCommission,
  calculateFinalPrice,
  convertCnyToUsd,
  formatPrice,
} from "./priceCalculator";

describe("Price Calculator Utilities", () => {
  describe("convertCnyToUsd", () => {
    it("converts CNY to USD correctly", () => {
      const result = convertCnyToUsd(100, 0.138);
      expect(result).toBe(13.8);
    });

    it("handles decimal values correctly", () => {
      const result = convertCnyToUsd(99.99, 0.138);
      expect(result).toBe(13.80);
    });

    it("rounds to 2 decimal places", () => {
      const result = convertCnyToUsd(123.456, 0.138);
      expect(result).toBe(17.04);
    });
  });

  describe("calculateCommission", () => {
    it("calculates 15% commission correctly", () => {
      const result = calculateCommission(100, 15);
      expect(result).toBe(15);
    });

    it("calculates 20% commission correctly", () => {
      const result = calculateCommission(500, 20);
      expect(result).toBe(100);
    });

    it("handles decimal percentages", () => {
      const result = calculateCommission(100, 12.5);
      expect(result).toBe(12.5);
    });

    it("rounds to 2 decimal places", () => {
      const result = calculateCommission(99.99, 15);
      expect(result).toBe(15); // 99.99 * 0.15 = 14.9985, rounds to 15
    });
  });

  describe("calculateFinalPrice", () => {
    it("calculates complete pricing breakdown", () => {
      const result = calculateFinalPrice({
        priceCny: 100,
        cnyToUsdRate: 0.138,
        shippingCostCny: 10,
        commissionPercentage: 15,
      });

      expect(result.priceCny).toBe(100);
      expect(result.priceUsd).toBe(13.8);
      expect(result.shippingCostCny).toBe(10);
      expect(result.shippingCostUsd).toBe(1.38);
      expect(result.commissionAmount).toBe(15);
      expect(result.commissionAmountUsd).toBe(2.07);
      expect(result.subtotalUsd).toBe(15.18);
      expect(result.finalPriceUsd).toBe(17.25);
    });

    it("handles high-value products", () => {
      const result = calculateFinalPrice({
        priceCny: 5000,
        cnyToUsdRate: 0.138,
        shippingCostCny: 50,
        commissionPercentage: 10,
      });

      expect(result.priceUsd).toBe(690);
      expect(result.shippingCostUsd).toBe(6.9);
      expect(result.commissionAmount).toBe(500);
      expect(result.commissionAmountUsd).toBe(69);
      expect(result.finalPriceUsd).toBe(765.9);
    });

    it("handles zero commission", () => {
      const result = calculateFinalPrice({
        priceCny: 100,
        cnyToUsdRate: 0.138,
        shippingCostCny: 10,
        commissionPercentage: 0,
      });

      expect(result.commissionAmount).toBe(0);
      expect(result.commissionAmountUsd).toBe(0);
      expect(result.finalPriceUsd).toBe(15.18);
    });

    it("handles high commission percentage", () => {
      const result = calculateFinalPrice({
        priceCny: 100,
        cnyToUsdRate: 0.138,
        shippingCostCny: 10,
        commissionPercentage: 50,
      });

      expect(result.commissionAmount).toBe(50);
      expect(result.commissionAmountUsd).toBe(6.9);
      expect(result.finalPriceUsd).toBe(22.08);
    });
  });

  describe("formatPrice", () => {
    it("formats USD prices correctly", () => {
      const result = formatPrice(13.8, "USD");
      expect(result).toBe("$13.80");
    });

    it("formats CNY prices correctly", () => {
      const result = formatPrice(100, "CNY");
      expect(result).toBe("¥100.00");
    });

    it("defaults to USD", () => {
      const result = formatPrice(50);
      expect(result).toBe("$50.00");
    });

    it("handles large amounts", () => {
      const result = formatPrice(1234.56, "USD");
      expect(result).toBe("$1234.56");
    });
  });
});
