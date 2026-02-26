import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ObraFácil | Orçamentos Inteligentes",
  description: "Faça o orçamento dos materiais da sua obra nas lojas mais baratas da sua região.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className="antialiased selection:bg-orange-500/30">
        <nav className="fixed top-0 w-full z-50 glass-card rounded-none border-t-0 border-x-0 px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-orange-600 rounded-lg flex items-center justify-center font-bold text-white">OF</div>
            <span className="font-bold text-xl tracking-tight">Obra<span className="text-orange-600">Fácil</span></span>
          </div>
          <div className="flex gap-6 text-sm font-medium">
            <a href="#" className="hover:text-orange-500 transition-colors">Dashboard</a>
            <a href="#" className="hover:text-orange-500 transition-colors">Histórico</a>
            <a href="#" className="hover:text-orange-500 transition-colors">Configurações</a>
          </div>
        </nav>
        <main className="pt-24 min-h-screen">
          {children}
        </main>
        <footer className="py-12 px-6 border-t border-white/5 text-center text-white/40 text-sm">
          <p>© 2024 ObraFácil - Simplificando sua construção.</p>
        </footer>
      </body>
    </html>
  );
}
