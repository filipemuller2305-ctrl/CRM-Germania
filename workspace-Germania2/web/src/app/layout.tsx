import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Sidebar } from "@/components/sidebar";
import { ScgStoreProvider } from "@/data/scg-store";
import "./globals.css";

export const metadata: Metadata = {
  title: "SCG — Sistema Comercial Germânia",
  description: "Sistema operacional da área comercial da Germânia Seguros.",
  icons: {
    icon: "/brand/germania-logo-oficial.jpg",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        <ScgStoreProvider>
          <Sidebar />
          <main className="scg-page-shell">{children}</main>
        </ScgStoreProvider>
      </body>
    </html>
  );
}
