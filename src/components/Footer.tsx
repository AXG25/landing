"use client";

import { Zap } from "lucide-react";

const footerLinks = [
  {
    title: "Navegación",
    links: [
      { label: "Soluciones", href: "#soluciones" },
      { label: "Calculadora", href: "#calculadora" },
      { label: "Precios", href: "#precios" },
      { label: "Sobre Mí", href: "#sobre-mi" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacidad", href: "#" },
      { label: "Términos", href: "#" },
      { label: "Cookies", href: "#" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="border-t border-white/5 bg-[#08080d]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          {/* Brand */}
          <div className="sm:col-span-2 lg:col-span-2">
            <a href="#" className="flex items-center gap-2 mb-4">
              <div className="relative">
                <Zap className="w-6 h-6 text-emerald-400" />
                <div className="absolute inset-0 bg-emerald-400/20 blur-lg rounded-full" />
              </div>
              <span className="text-xl font-bold gradient-text">NexusAI</span>
            </a>
            <p className="text-slate-500 text-sm leading-relaxed max-w-sm">
              Automatización inteligente que transforma la operación de tu
              negocio. Empleados digitales que trabajan 24/7 sin errores, sin
              descansos, sin excusas.
            </p>
          </div>

          {/* Links */}
          {footerLinks.map((group) => (
            <div key={group.title}>
              <h4 className="text-sm font-semibold text-slate-300 mb-4 uppercase tracking-wider">
                {group.title}
              </h4>
              <ul className="space-y-2">
                {group.links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      className="text-sm text-slate-500 hover:text-emerald-400 transition-colors"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="mt-12 pt-8 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-slate-600 text-xs">
            &copy; {new Date().getFullYear()} NexusAI. Todos los derechos
            reservados.
          </p>
          <p className="text-slate-700 text-xs">
            Diseñado con precisión. Construido para convertir.
          </p>
        </div>
      </div>
    </footer>
  );
}
