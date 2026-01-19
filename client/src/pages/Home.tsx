import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, Image, Link as LinkIcon, ShoppingCart } from "lucide-react";
import { getLoginUrl } from "@/const";
import { useState } from "react";
import { useLocation } from "wouter";

export default function Home() {
  const { user, isAuthenticated } = useAuth();
  const [, navigate] = useLocation();
  const [activeTab, setActiveTab] = useState("keyword");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPlatform, setSelectedPlatform] = useState<"1688" | "taobao" | "both">("both");
  const [imageUrl, setImageUrl] = useState("");
  const [productLink, setProductLink] = useState("");

  const handleKeywordSearch = () => {
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}&platform=${selectedPlatform}`);
    }
  };

  const handleImageSearch = () => {
    if (imageUrl.trim()) {
      navigate(`/search?image=${encodeURIComponent(imageUrl)}&platform=${selectedPlatform}`);
    }
  };

  const handleLinkSearch = () => {
    if (productLink.trim()) {
      navigate(`/search?link=${encodeURIComponent(productLink)}`);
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

          {/* Features Section */}
          <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="p-6 text-center">
              <Search className="w-12 h-12 text-blue-600 mx-auto mb-4" />
              <h3 className="font-semibold text-slate-900 mb-2">Búsqueda Inteligente</h3>
              <p className="text-slate-600 text-sm">
                Busca por palabra clave, imagen o enlace directo
              </p>
            </Card>
            <Card className="p-6 text-center">
              <ShoppingCart className="w-12 h-12 text-green-600 mx-auto mb-4" />
              <h3 className="font-semibold text-slate-900 mb-2">Precios en USD</h3>
              <p className="text-slate-600 text-sm">
                Conversión automática de CNY a USD en tiempo real
              </p>
            </Card>
            <Card className="p-6 text-center">
              <Image className="w-12 h-12 text-purple-600 mx-auto mb-4" />
              <h3 className="font-semibold text-slate-900 mb-2">Comisiones Claras</h3>
              <p className="text-slate-600 text-sm">
                Visualiza el precio final con envío y comisión incluidos
              </p>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
