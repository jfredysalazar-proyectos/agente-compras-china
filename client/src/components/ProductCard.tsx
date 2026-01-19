import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Heart, Share2, ExternalLink } from "lucide-react";
import { formatPrice } from "@/lib/priceFormatter";
import { useState } from "react";

export interface ProductCardProps {
  id: string;
  title: string;
  image: string;
  priceCny: number;
  priceUsd: number;
  shippingCostCny: number;
  shippingCostUsd: number;
  commissionPercentage: number;
  commissionAmountUsd: number;
  finalPriceUsd: number;
  platform: "1688" | "taobao";
  link: string;
  seller?: {
    name: string;
    rating?: number;
  };
  sales?: number;
}

export function ProductCard({
  id,
  title,
  image,
  priceCny,
  priceUsd,
  shippingCostCny,
  shippingCostUsd,
  commissionPercentage,
  commissionAmountUsd,
  finalPriceUsd,
  platform,
  link,
  seller,
  sales,
}: ProductCardProps) {
  const [isFavorited, setIsFavorited] = useState(false);

  const platformBadgeColor = platform === "1688" ? "bg-red-100 text-red-700" : "bg-orange-100 text-orange-700";
  const platformLabel = platform === "1688" ? "1688" : "Taobao";

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow">
      {/* Image Container */}
      <div className="relative bg-slate-100 overflow-hidden h-48">
        <img
          src={image}
          alt={title}
          className="w-full h-full object-cover hover:scale-105 transition-transform"
        />
        <div className="absolute top-2 right-2 flex gap-2">
          <span className={`px-2 py-1 rounded text-xs font-semibold ${platformBadgeColor}`}>
            {platformLabel}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 space-y-3">
        {/* Title */}
        <h3 className="font-semibold text-slate-900 line-clamp-2 text-sm">
          {title}
        </h3>

        {/* Seller Info */}
        {seller && (
          <div className="text-xs text-slate-600">
            <p className="font-medium">{seller.name}</p>
            {seller.rating && (
              <p className="text-yellow-600">⭐ {seller.rating.toFixed(1)}</p>
            )}
          </div>
        )}

        {/* Price Breakdown */}
        <div className="bg-slate-50 rounded-lg p-3 space-y-2 text-xs">
          <div className="flex justify-between">
            <span className="text-slate-600">Precio (CNY):</span>
            <span className="font-semibold text-slate-900">{formatPrice(priceCny, "CNY")}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-600">Precio (USD):</span>
            <span className="font-semibold text-slate-900">{formatPrice(priceUsd, "USD")}</span>
          </div>
          <div className="border-t border-slate-200 pt-2">
            <div className="flex justify-between">
              <span className="text-slate-600">Envío en China:</span>
              <span className="font-semibold text-slate-900">{formatPrice(shippingCostUsd, "USD")}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Comisión ({commissionPercentage}%):</span>
              <span className="font-semibold text-slate-900">{formatPrice(commissionAmountUsd, "USD")}</span>
            </div>
          </div>
        </div>

        {/* Final Price */}
        <div className="bg-blue-50 rounded-lg p-3 border border-blue-200">
          <p className="text-xs text-slate-600 mb-1">Precio Final</p>
          <p className="text-2xl font-bold text-blue-600">{formatPrice(finalPriceUsd, "USD")}</p>
        </div>

        {/* Actions */}
        <div className="flex gap-2 pt-2">
          <Button
            variant="outline"
            size="sm"
            className="flex-1"
            onClick={() => setIsFavorited(!isFavorited)}
          >
            <Heart
              className={`w-4 h-4 ${isFavorited ? "fill-red-500 text-red-500" : ""}`}
            />
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="flex-1"
            onClick={() => {
              navigator.share({
                title: title,
                text: `Mira este producto: ${title}`,
                url: link,
              }).catch(() => {
                // Fallback: copy to clipboard
                navigator.clipboard.writeText(link);
              });
            }}
          >
            <Share2 className="w-4 h-4" />
          </Button>
          <Button
            size="sm"
            className="flex-1"
            asChild
          >
            <a href={link} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="w-4 h-4" />
            </a>
          </Button>
        </div>

        {/* Sales Info */}
        {sales && (
          <p className="text-xs text-slate-500 text-center">
            {sales.toLocaleString()} ventas
          </p>
        )}
      </div>
    </Card>
  );
}
