import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, Image, Link as LinkIcon, ShoppingCart } from "lucide-react";
import { getLoginUrl } from "@/const";
import { useState } from "react";
import { trpc } from "@/lib/trpc";

export default function Home() {
  const { user, isAuthenticated } = useAuth();
  const [activeTab, setActiveTab] = useState("keyword");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPlatform, setSelectedPlatform] = useState<"1688" | "taobao" | "both">("both");
  const [imageUrl, setImageUrl] = useState("");
  const [productLink, setProductLink] = useState("");

  // Search queries
  const keywordSearch = trpc.search.byKeyword.useQuery(
    { query: searchQuery, platform: selectedPlatform },
    { enabled: false }
  );

  const imageSearch = trpc.search.byImage.useQuery(
    { imageUrl, platform: selectedPlatform },
    { enabled: false }
  );

  const linkSearch = trpc.search.byLink.useQuery(
    { productLink },
    { enabled: false }
  );

  const handleKeywordSearch = () => {
    if (searchQuery.trim()) {
      keywordSearch.refetch();
    }
  };

  const handleImageSearch = () => {
    if (imageUrl.trim()) {
      imageSearch.refetch();
    }
  };

  const handleLinkSearch = () => {
    if (productLink.trim()) {
      linkSearch.refetch();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-slate-200">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <ShoppingCart className="w-8 h-8 text-blue-600" />
            <h1 className="text-2xl font-bold text-slate-900">Agente de Compras</h1>
          </div>
          <div className="flex items-center gap-4">
            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                <span className="text-sm text-slate-600">{user?.name}</span>
                <Button variant="outline" size="sm">Perfil</Button>
              </div>
            ) : (
              <Button asChild size="sm">
                <a href={getLoginUrl()}>Iniciar Sesión</a>
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          {/* Hero Section */}
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-slate-900 mb-4">
              Busca Productos de China
            </h2>
            <p className="text-lg text-slate-600">
              Encuentra los mejores productos de 1688 y Taobao con precios en USD
            </p>
          </div>

          {/* Search Card */}
          <Card className="p-8 shadow-lg">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-3 mb-8">
                <TabsTrigger value="keyword" className="flex items-center gap-2">
                  <Search className="w-4 h-4" />
                  Palabra Clave
                </TabsTrigger>
                <TabsTrigger value="image" className="flex items-center gap-2">
                  <Image className="w-4 h-4" />
                  Imagen
                </TabsTrigger>
                <TabsTrigger value="link" className="flex items-center gap-2">
                  <LinkIcon className="w-4 h-4" />
                  Enlace
                </TabsTrigger>
              </TabsList>

              {/* Keyword Search */}
              <TabsContent value="keyword" className="space-y-4">
                <div className="space-y-4">
                  <Input
                    placeholder="Ej: Camisetas, Zapatos, Electronica..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyPress={(e) => e.key === "Enter" && handleKeywordSearch()}
                    className="h-12 text-base"
                  />
                  <div className="flex gap-2">
                    <select
                      value={selectedPlatform}
                      onChange={(e) => setSelectedPlatform(e.target.value as "1688" | "taobao" | "both")}
                      className="px-4 py-2 border border-slate-300 rounded-lg"
                    >
                      <option value="both">Ambas plataformas</option>
                      <option value="1688">1688.com</option>
                      <option value="taobao">Taobao.com</option>
                    </select>
                    <Button onClick={handleKeywordSearch} className="flex-1" size="lg">
                      Buscar
                    </Button>
                  </div>
                </div>
              </TabsContent>

              {/* Image Search */}
              <TabsContent value="image" className="space-y-4">
                <div className="space-y-4">
                  <Input
                    placeholder="Ingresa la URL de la imagen"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    type="url"
                    className="h-12 text-base"
                  />
                  <div className="flex gap-2">
                    <select
                      value={selectedPlatform}
                      onChange={(e) => setSelectedPlatform(e.target.value as "1688" | "taobao" | "both")}
                      className="px-4 py-2 border border-slate-300 rounded-lg"
                    >
                      <option value="both">Ambas plataformas</option>
                      <option value="1688">1688.com</option>
                      <option value="taobao">Taobao.com</option>
                    </select>
                    <Button onClick={handleImageSearch} className="flex-1" size="lg">
                      Buscar por Imagen
                    </Button>
                  </div>
                </div>
              </TabsContent>

              {/* Link Search */}
              <TabsContent value="link" className="space-y-4">
                <div className="space-y-4">
                  <Input
                    placeholder="Pega el enlace del producto de 1688 o Taobao"
                    value={productLink}
                    onChange={(e) => setProductLink(e.target.value)}
                    type="url"
                    className="h-12 text-base"
                  />
                  <Button onClick={handleLinkSearch} className="w-full" size="lg">
                    Obtener Detalles
                  </Button>
                </div>
              </TabsContent>
            </Tabs>
          </Card>

          {/* Results Section */}
          {(keywordSearch.data || imageSearch.data || linkSearch.data) && (
            <div className="mt-12">
              <h3 className="text-2xl font-bold text-slate-900 mb-6">Resultados</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* Results will be displayed here */}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
