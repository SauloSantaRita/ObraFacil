"use client";

import { useState } from "react";
import { Upload, FileSpreadsheet, Search, CheckCircle2, Store, Phone, Loader2, MapPin, ArrowLeft, ExternalLink, ChevronRight } from "lucide-react";
import { MaterialItem, parseExcelFile } from "@/lib/excel-parser";

export default function Home() {
  const [items, setItems] = useState<MaterialItem[]>([]);
  const [results, setResults] = useState<any[]>([]);
  const [location, setLocation] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [isScraping, setIsScraping] = useState(false);
  const [selectedItemIndex, setSelectedItemIndex] = useState<number | null>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const parsedItems = await parseExcelFile(file);
      setItems(parsedItems);
      setResults([]);
      setSelectedItemIndex(null);
    } catch (error) {
      console.error("Erro ao processar arquivo:", error);
    } finally {
      setIsUploading(false);
    }
  };

  const startBudgeting = async () => {
    if (items.length === 0) return;

    setIsScraping(true);
    try {
      const response = await fetch('/api/scrape', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items, location }),
      });

      const data = await response.json();
      setResults(data.results);
    } catch (error) {
      console.error("Erro no orçamento:", error);
    } finally {
      setIsScraping(false);
    }
  };

  // Detail View Component
  if (selectedItemIndex !== null && results[selectedItemIndex]) {
    const detailItem = results[selectedItemIndex];
    return (
      <div className="max-w-6xl mx-auto px-6 pb-24 animate-in fade-in slide-in-from-right-8 duration-500">
        <button
          onClick={() => setSelectedItemIndex(null)}
          className="flex items-center gap-2 text-white/40 hover:text-orange-500 transition-colors mb-8 group"
        >
          <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
          <span>Voltar para Lista Completa</span>
        </button>

        <div className="mb-12">
          <h2 className="text-4xl font-extrabold mb-2 tracking-tight">{detailItem.item}</h2>
          <p className="text-white/40">Exibindo os 5 melhores preços encontrados {location ? `em ${location}` : 'no Brasil'}</p>
        </div>

        <div className="grid gap-6">
          {detailItem.findings.map((finding: any, idx: number) => (
            <div key={idx} className={`glass-card p-8 flex flex-col md:flex-row justify-between items-center gap-8 ${finding.is_cheapest ? 'border-l-4 border-l-green-500' : 'border-l-1 border-white/10'}`}>
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="font-bold text-xl">{finding.store_name}</h3>
                  {finding.is_regional && (
                    <span className="bg-green-600/20 text-green-500 text-[10px] px-2 py-1 rounded-full font-black uppercase tracking-widest">Regional</span>
                  )}
                  {finding.is_cheapest && (
                    <span className="bg-orange-600/20 text-orange-500 text-[10px] px-2 py-1 rounded-full font-black uppercase tracking-widest">Melhor Preço</span>
                  )}
                </div>
                <p className="text-white/40 text-sm">Disponibilidade imediata verificada via Google Shopping</p>
              </div>

              <div className="flex flex-wrap gap-4 items-center justify-end">
                <div className="text-right mr-4">
                  <p className="text-[10px] uppercase text-white/40 font-bold tracking-widest mb-1">Preço Unitário</p>
                  <p className={`text-3xl font-black ${finding.is_cheapest ? 'text-green-500' : 'text-white'}`}>
                    R$ {finding.price}
                  </p>
                </div>

                <div className="flex flex-col gap-2">
                  <a
                    href={finding.product_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary min-w-[160px] justify-center"
                  >
                    <ExternalLink size={18} />
                    Ir para Loja
                  </a>
                  <a
                    href={finding.maps_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 text-xs text-white/40 hover:text-white transition-colors"
                  >
                    <Phone size={14} />
                    Ver Contato (Maps)
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-6 pb-24">
      {/* Hero Section */}
      <section className="py-12 text-center">
        <h1 className="text-5xl font-extrabold mb-4 tracking-tight">
          Sua obra, com o <span className="text-orange-600">melhor preço.</span>
        </h1>
        <p className="text-xl text-white/60 max-w-2xl mx-auto">
          Faça o upload da sua planilha de materiais e nós encontramos as lojas mais baratas na sua região automaticamente.
        </p>
      </section>

      {/* Location Input Group */}
      <div className="max-w-md mx-auto mb-8 relative group">
        <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
          <MapPin className="text-orange-600 w-5 h-5 group-focus-within:scale-110 transition-transform" />
        </div>
        <input
          type="text"
          placeholder="Digite sua cidade ou CEP para busca local..."
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-6 focus:outline-none focus:border-orange-500/50 focus:ring-4 focus:ring-orange-500/10 transition-all text-lg"
        />
      </div>

      {/* Upload Section */}
      {!items.length && (
        <div className="glass-card p-12 mb-12 flex flex-col items-center justify-center border-dashed border-2 border-white/10 hover:border-orange-500/50 cursor-pointer group relative">
          <input
            type="file"
            accept=".xlsx, .xls"
            onChange={handleFileUpload}
            className="absolute inset-0 opacity-0 cursor-pointer"
          />
          <div className="w-16 h-16 bg-orange-600/10 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <Upload className="text-orange-600 w-8 h-8" />
          </div>
          <h2 className="text-xl font-semibold mb-2">Clique ou arraste sua planilha</h2>
          <p className="text-white/40">Suporta arquivos Excel (.xlsx, .xls)</p>
        </div>
      )}

      {/* Items Preview */}
      {items.length > 0 && results.length === 0 && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="flex justify-between items-center bg-white/5 p-4 rounded-xl border border-white/10">
            <div className="flex items-center gap-3">
              <FileSpreadsheet className="text-orange-600" />
              <div>
                <h3 className="font-bold">Planilha Processada</h3>
                <p className="text-sm text-white/40">{items.length} itens encontrados {location ? `para ${location}` : ''}</p>
              </div>
            </div>
            <button
              onClick={startBudgeting}
              disabled={isScraping}
              className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isScraping ? <Loader2 className="animate-spin" size={18} /> : <Search size={18} />}
              {isScraping ? "Buscando Preços..." : "Encontrar Melhores Preços"}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {items.map((item, idx) => (
              <div key={idx} className="glass-card p-4">
                <h4 className="font-medium mb-1 truncate">{item.description}</h4>
                <div className="flex justify-between text-xs text-white/40">
                  <span>Qtd: {item.quantity} {item.unit}</span>
                  {item.originalPrice && <span>Base: R$ {item.originalPrice}</span>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Scraped Results */}
      {results.length > 0 && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-8 duration-700">
          <div className="flex justify-between items-end">
            <h3 className="text-2xl font-bold flex items-center gap-2">
              <CheckCircle2 className="text-green-500" />
              Melhores Orçamentos Encontrados
            </h3>
            <button onClick={() => { setItems([]); setResults([]); setSelectedItemIndex(null); }} className="text-white/40 hover:text-white text-sm">
              Novo Orçamento
            </button>
          </div>

          <div className="grid gap-4">
            {results.map((res, idx) => {
              const bestPrice = res.findings[0];
              return (
                <div
                  key={idx}
                  onClick={() => setSelectedItemIndex(idx)}
                  className="glass-card p-6 flex flex-col md:flex-row justify-between items-center gap-6 border-l-4 border-l-green-500 cursor-pointer hover:bg-white/[0.05] relative group"
                >
                  <div className="flex-1">
                    <h4 className="font-bold text-lg mb-1">{res.item}</h4>
                    <div className="flex gap-3">
                      <span className="text-xs bg-white/5 px-2 py-1 rounded text-white/60">
                        {items[idx]?.quantity} {items[idx]?.unit}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-4 items-center justify-end" onClick={(e) => e.stopPropagation()}>
                    <div className="px-5 py-3 bg-green-500/10 border border-green-500/20 rounded-xl flex items-center gap-3 relative">
                      {bestPrice.is_regional ? (
                        <span className="absolute -top-2 -right-2 bg-green-600 text-[8px] text-white px-1.5 py-0.5 rounded-full font-bold uppercase">Regional</span>
                      ) : (location && (
                        <span className="absolute -top-2 -right-2 bg-orange-600 text-[8px] text-white px-1.5 py-0.5 rounded-full font-bold uppercase">Geral</span>
                      ))}
                      <Store size={20} className="text-green-500" />
                      <div>
                        <p className="text-[10px] uppercase text-green-500/60 font-black tracking-widest">{bestPrice.store_name}</p>
                        <p className="text-2xl font-black text-green-500">R$ {bestPrice.price}</p>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2 min-w-[120px]">
                      <a
                        href={bestPrice.product_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-white/10 hover:bg-orange-600 text-white text-xs px-4 py-2 rounded-lg flex items-center justify-center gap-2 transition-all font-bold"
                      >
                        <ExternalLink size={14} />
                        Loja
                      </a>
                      <a
                        href={bestPrice.maps_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-white/5 hover:bg-white/20 text-white/60 text-[10px] px-3 py-1 rounded-lg flex items-center justify-center gap-2 transition-all"
                      >
                        <Phone size={12} />
                        Contato
                      </a>
                    </div>

                    <div className="p-2 text-white/10 group-hover:text-orange-500 transition-colors ml-2">
                      <ChevronRight size={20} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
