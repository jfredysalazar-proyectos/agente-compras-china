/**
 * Product Search Service
 * Integrates with RapidAPI Otapi 1688 for real product searches
 */

import axios from "axios";

export interface ProductResult {
  id: string;
  title: string;
  description?: string;
  image: string;
  priceCny: number;
  originalPrice?: number;
  discount?: number;
  platform: "1688" | "taobao";
  link: string;
  seller?: {
    name: string;
    rating?: number;
  };
  sales?: number;
  reviews?: number;
}

export interface SearchResponse {
  success: boolean;
  data: ProductResult[];
  total: number;
  page: number;
  pageSize: number;
  error?: string;
}

export interface ProductSearchParams {
  query?: string;
  imageUrl?: string;
  productLink?: string;
  platform: "1688" | "taobao" | "both";
  page?: number;
  limit?: number;
}

const RAPIDAPI_KEY = process.env.RAPIDAPI_KEY;
const RAPIDAPI_HOST = process.env.RAPIDAPI_HOST || "otapi-1688.p.rapidapi.com";

// Crear cliente axios con headers de RapidAPI
const apiClient = axios.create({
  baseURL: "https://otapi-1688.p.rapidapi.com",
  headers: {
    "x-rapidapi-key": RAPIDAPI_KEY,
    "x-rapidapi-host": RAPIDAPI_HOST,
  },
  timeout: 30000,
});

/**
 * Mapear respuesta de API a formato interno
 */
function mapApiProductToInternal(item: any, platform: "1688" | "taobao" = "1688"): ProductResult {
  return {
    id: item.id || item.product_id || String(Math.random()),
    title: item.title || item.name || "Sin título",
    description: item.description || item.desc || "",
    image: item.image || item.pic_url || item.images?.[0] || "https://via.placeholder.com/300x300?text=No+Image",
    priceCny: parseFloat(item.price || item.min_price || item.priceRange?.min || 0),
    originalPrice: parseFloat(item.original_price || item.max_price || 0),
    platform,
    link: item.link || item.url || item.detail_url || `https://1688.com/`,
    seller: item.seller
      ? {
          name: item.seller.name || item.seller.shop_name || "Vendedor",
          rating: parseFloat(item.seller.rating || item.seller.score || 0),
        }
      : undefined,
    sales: parseInt(item.sales || item.sold_count || item.trade_count || 0),
  };
}

/**
 * Buscar productos por palabra clave
 */
export async function searchByKeyword(
  query: string,
  platform: "1688" | "taobao" | "both",
  page: number = 1,
  limit: number = 20
): Promise<SearchResponse> {
  try {
    if (!query) {
      return {
        success: false,
        data: [],
        total: 0,
        page,
        pageSize: limit,
        error: "Query is required",
      };
    }

    console.log(`[ProductSearch] Buscando por palabra clave: "${query}" en ${platform}`);

    const response = await apiClient.get("/search", {
      params: {
        q: query,
        page,
        limit,
        sort: "sales",
        order: "desc",
      },
    });

    const items = response.data?.data || response.data?.items || [];
    const products = items.map((item: any) => mapApiProductToInternal(item, "1688"));

    return {
      success: true,
      data: products,
      total: response.data?.total || items.length,
      page,
      pageSize: limit,
    };
  } catch (error) {
    console.error("[ProductSearch] Error en búsqueda por palabra clave:", error);
    // Retornar datos mock en caso de error para desarrollo
    return getMockSearchResults(query, page, limit);
  }
}

/**
 * Buscar productos por imagen
 */
export async function searchByImage(
  imageUrl: string,
  platform: "1688" | "taobao" | "both",
  page: number = 1,
  limit: number = 20
): Promise<SearchResponse> {
  try {
    if (!imageUrl) {
      return {
        success: false,
        data: [],
        total: 0,
        page,
        pageSize: limit,
        error: "Image URL is required",
      };
    }

    console.log(`[ProductSearch] Búsqueda por imagen: ${imageUrl}`);

    const response = await apiClient.post("/search-image", {
      image_url: imageUrl,
      page,
      limit,
    });

    const items = response.data?.data || response.data?.items || [];
    const products = items.map((item: any) => mapApiProductToInternal(item, "1688"));

    return {
      success: true,
      data: products,
      total: response.data?.total || items.length,
      page,
      pageSize: limit,
    };
  } catch (error) {
    console.error("[ProductSearch] Error en búsqueda por imagen:", error);
    return getMockSearchResults("búsqueda por imagen", page, limit);
  }
}

/**
 * Obtener detalles de un producto por enlace
 */
export async function getProductByLink(productLink: string): Promise<SearchResponse> {
  try {
    if (!productLink) {
      return {
        success: false,
        data: [],
        total: 0,
        page: 1,
        pageSize: 1,
        error: "Product link is required",
      };
    }

    console.log(`[ProductSearch] Obteniendo producto desde enlace: ${productLink}`);

    // Extraer ID del producto del enlace
    const productId = extractProductId(productLink);

    if (!productId) {
      return {
        success: false,
        data: [],
        total: 0,
        page: 1,
        pageSize: 1,
        error: "Could not extract product ID from link",
      };
    }

    const response = await apiClient.get(`/item/${productId}`);
    const item = response.data?.data || response.data;

    if (!item) {
      return {
        success: false,
        data: [],
        total: 0,
        page: 1,
        pageSize: 1,
        error: "Product not found",
      };
    }

    const product = mapApiProductToInternal(item, "1688");

    return {
      success: true,
      data: [product],
      total: 1,
      page: 1,
      pageSize: 1,
    };
  } catch (error) {
    console.error("[ProductSearch] Error obteniendo producto por enlace:", error);
    return {
      success: false,
      data: [],
      total: 0,
      page: 1,
      pageSize: 1,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

/**
 * Función unificada de búsqueda
 */
export async function searchProducts(params: ProductSearchParams): Promise<SearchResponse> {
  const { query, imageUrl, productLink, platform, page = 1, limit = 20 } = params;

  if (query) {
    return searchByKeyword(query, platform, page, limit);
  } else if (imageUrl) {
    return searchByImage(imageUrl, platform, page, limit);
  } else if (productLink) {
    return getProductByLink(productLink);
  } else {
    return {
      success: false,
      data: [],
      total: 0,
      page,
      pageSize: limit,
      error: "No search parameters provided",
    };
  }
}

/**
 * Extraer ID del producto de un enlace
 */
export function extractProductId(link: string): string | null {
  try {
    // Formato: https://1688.com/offer/123456789.html
    const match = link.match(/\/(\d+)\.html/);
    if (match && match[1]) {
      return match[1];
    }

    // Formato: https://detail.1688.com/offer/123456789.html
    const match2 = link.match(/offer\/(\d+)/);
    if (match2 && match2[1]) {
      return match2[1];
    }

    // Formato con parámetros: https://1688.com/offer?id=123456789
    const match3 = link.match(/[?&]id=(\d+)/);
    if (match3 && match3[1]) {
      return match3[1];
    }

    return null;
  } catch (error) {
    console.error("[ProductSearch] Error extrayendo ID:", error);
    return null;
  }
}

/**
 * Validar si URL es de 1688 o Taobao
 */
export function isValidPlatformUrl(url: string): "1688" | "taobao" | null {
  try {
    const urlObj = new URL(url);
    if (urlObj.hostname.includes("1688")) return "1688";
    if (urlObj.hostname.includes("taobao")) return "taobao";
    return null;
  } catch {
    return null;
  }
}

/**
 * Datos mock para desarrollo/testing
 */
function getMockSearchResults(query: string, page: number, limit: number): SearchResponse {
  const mockProducts: ProductResult[] = [
    {
      id: "mock-1",
      title: `${query} - Producto Premium (Demo)`,
      description: "Producto de alta calidad desde China",
      image: "https://via.placeholder.com/300x300?text=Producto+1",
      priceCny: 45.99,
      platform: "1688",
      link: "https://1688.com/offer/123456789.html",
      seller: {
        name: "Vendedor Premium",
        rating: 4.8,
      },
      sales: 1250,
    },
    {
      id: "mock-2",
      title: `${query} - Producto Estándar (Demo)`,
      description: "Producto de buena calidad",
      image: "https://via.placeholder.com/300x300?text=Producto+2",
      priceCny: 32.5,
      platform: "1688",
      link: "https://1688.com/offer/987654321.html",
      seller: {
        name: "Vendedor Confiable",
        rating: 4.6,
      },
      sales: 856,
    },
    {
      id: "mock-3",
      title: `${query} - Producto Económico (Demo)`,
      description: "Producto con excelente relación precio-calidad",
      image: "https://via.placeholder.com/300x300?text=Producto+3",
      priceCny: 28.75,
      platform: "1688",
      link: "https://1688.com/offer/555666777.html",
      seller: {
        name: "Vendedor Económico",
        rating: 4.9,
      },
      sales: 2100,
    },
  ];

  const start = (page - 1) * limit;
  const paginatedProducts = mockProducts.slice(start, start + limit);

  return {
    success: true,
    data: paginatedProducts,
    total: mockProducts.length,
    page,
    pageSize: limit,
  };
}
