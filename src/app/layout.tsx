import type { Metadata, Viewport } from "next";
import { Archivo, Martian_Mono } from "next/font/google";
import "./globals.css";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
});

const martian = Martian_Mono({
  variable: "--font-martian",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AXG25 — Agentes de IA que atienden tu WhatsApp",
  description:
    "Agentes de IA para restaurantes, barberías, clínicas, odontologías y estudios de tatuaje: toman pedidos, agendan citas y resuelven dudas por WhatsApp. Nosotros los montamos y los mantenemos.",
  keywords: ["agentes de IA", "WhatsApp", "agendar citas", "pedidos", "automatización", "Colombia"],
};

export const viewport: Viewport = {
  themeColor: "#d3d6d9",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className={`${archivo.variable} ${martian.variable} overflow-x-hidden`}>
        {children}
      </body>
    </html>
  );
}
