import { describe, it, expect, beforeAll } from "vitest";
import { searchByKeyword, extractProductId, isValidPlatformUrl } from "./productSearchService";

describe("Product Search Service", () => {
  describe("extractProductId", () => {
    it("should extract product ID from 1688 URL with .html", () => {
      const url = "https://1688.com/offer/123456789.html";
      const id = extractProductId(url);
      expect(id).toBe("123456789");
    });

    it("should extract product ID from detail.1688.com URL", () => {
      const url = "https://detail.1688.com/offer/987654321.html";
      const id = extractProductId(url);
      expect(id).toBe("987654321");
    });

    it("should extract product ID from URL with query parameters", () => {
      const url = "https://1688.com/offer?id=555666777";
      const id = extractProductId(url);
      expect(id).toBe("555666777");
    });

    it("should return null for invalid URL", () => {
      const url = "https://example.com/invalid";
      const id = extractProductId(url);
      expect(id).toBeNull();
    });
  });

  describe("isValidPlatformUrl", () => {
    it("should identify 1688 URLs", () => {
      const url = "https://1688.com/offer/123456789.html";
      const platform = isValidPlatformUrl(url);
      expect(platform).toBe("1688");
    });

    it("should identify taobao URLs", () => {
      const url = "https://item.taobao.com/item.htm?id=123456789";
      const platform = isValidPlatformUrl(url);
      expect(platform).toBe("taobao");
    });

    it("should return null for unknown platform", () => {
      const url = "https://example.com/product/123";
      const platform = isValidPlatformUrl(url);
      expect(platform).toBeNull();
    });
  });

  describe("searchByKeyword", () => {
    it("should return mock results when API is not available", async () => {
      const result = await searchByKeyword("camiseta", "1688", 1, 20);
      
      expect(result.success).toBe(true);
      expect(Array.isArray(result.data)).toBe(true);
      expect(result.data.length).toBeGreaterThan(0);
      expect(result.page).toBe(1);
      expect(result.pageSize).toBe(20);
    });

    it("should return error for empty query", async () => {
      const result = await searchByKeyword("", "1688", 1, 20);
      
      expect(result.success).toBe(false);
      expect(result.data.length).toBe(0);
      expect(result.error).toBeDefined();
    });

    it("should return products with required fields", async () => {
      const result = await searchByKeyword("zapatos", "1688", 1, 20);
      
      if (result.data.length > 0) {
        const product = result.data[0];
        expect(product.id).toBeDefined();
        expect(product.title).toBeDefined();
        expect(product.image).toBeDefined();
        expect(product.priceCny).toBeGreaterThan(0);
        expect(product.platform).toBe("1688");
        expect(product.link).toBeDefined();
      }
    });

    it("should handle pagination", async () => {
      const result1 = await searchByKeyword("producto", "1688", 1, 2);
      const result2 = await searchByKeyword("producto", "1688", 2, 2);
      
      expect(result1.page).toBe(1);
      expect(result2.page).toBe(2);
      
      // Mock data should have different results for different pages
      if (result1.data.length > 0 && result2.data.length > 0) {
        expect(result1.data[0].id).not.toBe(result2.data[0].id);
      }
    });
  });
});
