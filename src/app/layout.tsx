import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { ClickSounds } from "@/components/ClickSounds";
import { MusicPlayer } from "@/components/MusicPlayer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "NexusAI — Automatización Inteligente para Tu Negocio",
  description:
    "Deja de perder clientes, tiempo y dinero por procesos lentos. Automatiza tu operación con empleados digitales que trabajan 24/7 sin errores.",
  keywords: [
    "automatización",
    "IA",
    "inteligencia artificial",
    "chatbot",
    "n8n",
    "productividad",
  ],
  icons: {
    icon: "https://z-cdn.chatglm.cn/z-ai/static/logo.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="dark" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-[#0a0a0f] text-[#f1f5f9]`}
      >
        <ClickSounds />
        <MusicPlayer />
        {children}
        <Toaster />
      </body>
    </html>
  );
}
