import type { Metadata, Viewport } from "next";
import { Archivo, Bricolage_Grotesque, Martian_Mono } from "next/font/google";
import "./globals.css";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
});

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
});

const martian = Martian_Mono({
  variable: "--font-martian",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AXG25 — Trabajadores virtuales para tu negocio",
  description:
    "Trabajadores virtuales con IA que agendan citas, toman pedidos, contestan llamadas, resuelven dudas y administran tu tienda e inventario, 24/7. Te armamos el que tu negocio necesite.",
  keywords: ["agentes de IA", "WhatsApp", "agendar citas", "pedidos", "automatización", "Colombia"],
};

export const viewport: Viewport = {
  themeColor: "#f5f6f8",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className={`${archivo.variable} ${bricolage.variable} ${martian.variable} overflow-x-hidden`}>
        {children}
      </body>
    </html>
  );
}
