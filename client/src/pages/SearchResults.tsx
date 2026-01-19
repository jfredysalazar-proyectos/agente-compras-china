import { useLocation } from "wouter";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/ProductCard";
import { trpc } from "@/lib/trpc";
import { ChevronLeft, Loader2 } from "lucide-react";
import { calculateFinalPrice } from "@/lib/priceCalculator";

export default function SearchResults() {
  const [location, navigate] = useLocation();
  const [page, setPage] = useState(1);
  const [searchType, setSearchType] = useState<"keyword" | "image" | "link" | null>(null);
  const [searchValue, setSearchValue] = useState("");
  const [platform, setPlatform] = useState<"1688" | "taobao" | "both">("both");

  // Parse URL parameters
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get("q");
    const image = params.get("image");
    const link = params.get("link");
    const plat = (params.get("platform") || "both") as "1688" | "taobao" | "both";

    setPlatform(plat);

    if (q) {
      setSearchType("keyword");
      setSearchValue(q);
    } else if (image) {
      setSearchType("image");
      setSearchValue(image);
    } else if (link) {
      setSearchType("link");
      setSearchValue(link);
    }
  }, [location]);

  // Perform searches based on type
  const keywordSearch = trpc.search.byKeyword.useQuery(
    { query: searchValue, platform, page, limit: 20 },
    { enabled: searchType === "keyword" && !!searchValue }
  );

  const imageSearch = trpc.search.byImage.useQuery(
    { imageUrl: searchValue, platform, page, limit: 20 },
    { enabled: searchType === "image" && !!searchValue }
  );

  const linkSearch = trpc.search.byLink.useQuery(
    { productLink: searchValue },
    { enabled: searchType === "link" && !!searchValue }
  );

  // Get results from active search
  const getResults = () => {
    if (searchType === "keyword") return keywordSearch.data;
    if (searchType === "image") return imageSearch.data;
    if (searchType === "link") return linkSearch.data;
    return null;
  };

  const getIsLoading = () => {
    if (searchType === "keyword") return keywordSearch.isLoading;
    if (searchType === "image") return imageSearch.isLoading;
    if (searchType === "link") return linkSearch.isLoading;
    return false;
  };

  const results = getResults();
  const isLoading = getIsLoading();

  if (!searchType || !searchValue) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <div className="text-center">
          <p className="text-slate-600 mb-4">No hay parámetros de búsqueda</p>
          <Button onClick={() => navigate("/")} variant="outline">
            Volver a Inicio
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-slate-200">
        <div className="container mx-auto px-4 py-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate("/")}
            className="flex items-center gap-2 mb-4"
          >
            <ChevronLeft className="w-4 h-4" />
            Volver
          </Button>
          <h1 className="text-2xl font-bold text-slate-900">
            {searchType === "keyword" ? `Resultados para: "${searchValue}"` : "Resultados de búsqueda"}
          </h1>
          {results && (
            <p className="text-slate-600 mt-2">
              Se encontraron {results.total} productos
            </p>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-12">
        {isLoading ? (
          <div className="flex justify-center items-center min-h-96">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          </div>
        ) : results && results.data && results.data.length > 0 ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {results.data.map((product) => {
                // Calculate final price for display
                const pricing = calculateFinalPrice({
                  priceCny: product.priceCny,
                  cnyToUsdRate: 0.138,
                  shippingCostCny: 10,
                  commissionPercentage: 15,
                });

                return (
                  <ProductCard
                    key={product.id}
                    id={product.id}
                    title={product.title}
                    image={product.image}
                    priceCny={product.priceCny}
                    priceUsd={pricing.priceUsd}
                    shippingCostCny={pricing.shippingCostCny}
                    shippingCostUsd={pricing.shippingCostUsd}
                    commissionPercentage={15}
                    commissionAmountUsd={pricing.commissionAmountUsd}
                    finalPriceUsd={pricing.finalPriceUsd}
                    platform={product.platform}
                    link={product.link}
                    seller={product.seller}
                    sales={product.sales}
                  />
                );
              })}
            </div>

            {/* Pagination */}
            {results.total > results.pageSize && (
              <div className="flex justify-center gap-2">
                <Button
                  variant="outline"
                  disabled={page === 1}
                  onClick={() => setPage(page - 1)}
                >
                  Anterior
                </Button>
                <span className="px-4 py-2 text-slate-600">
                  Página {page} de {Math.ceil(results.total / results.pageSize)}
                </span>
                <Button
                  variant="outline"
                  disabled={page >= Math.ceil(results.total / results.pageSize)}
                  onClick={() => setPage(page + 1)}
                >
                  Siguiente
                </Button>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-12">
            <p className="text-slate-600 mb-4">No se encontraron productos</p>
            <Button onClick={() => navigate("/")} variant="outline">
              Intentar otra búsqueda
            </Button>
          </div>
        )}
      </main>
    </div>
  );
}
