"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import {
  Check,
  ArrowRight,
  Wrench,
  CloudCog,
  Handshake,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const tiers = [
  {
    name: "Implementación",
    subtitle: "Pago Único",
    price: "~$2,000 USD",
    priceCOP: "~7.500.000 COP",
    description:
      "Automatización completa con despliegue, documentación y formación básica para que puedas hacer cambios por tu cuenta.",
    icon: Wrench,
    accentColor: "violet" as const,
    features: [
      "1 automatización completa (n8n, chatbot o integración)",
      "Despliegue en tu infraestructura o la nuestra",
      "Documentación técnica y de usuario",
      "Formación básica para editar flujos",
      "30 días de soporte post-entrega",
    ],
    cta: "Hablemos de tu proyecto",
    recommended: false,
  },
  {
    name: "SaaS",
    subtitle: "Suscripción Mensual por Automatización",
    price: "~$160 USD/mes",
    priceCOP: "~600.000 COP/mes",
    description:
      "Cada automatización activa incluye monitoreo, optimización continua y soporte prioritario.",
    icon: CloudCog,
    accentColor: "emerald" as const,
    features: [
      "Monitoreo y optimización continua",
      "Soporte prioritario",
      "Ajustes y mejoras mensuales",
      "Reportes de rendimiento",
      "Escalable: agrega más automatizaciones cuando quieras",
    ],
    cta: "Hablemos de tu proyecto",
    recommended: true,
  },
  {
    name: "Socio",
    subtitle: "Cuota Mensual Fija",
    price: "~$800 USD/mes",
    priceCOP: "~3.000.000 COP/mes",
    description:
      "Automatizaciones ilimitadas y soporte 24/7. Tu departamento de automatización por una cuota fija.",
    icon: Handshake,
    accentColor: "amber" as const,
    features: [
      "Automatizaciones ilimitadas",
      "Soporte dedicado 24/7",
      "Reuniones semanales de seguimiento",
      "Estrategia de automatización completa",
      "Desarrollo web y apps internas incluidas",
    ],
    cta: "Hablemos de tu proyecto",
    recommended: false,
  },
];

const accentStyles = {
  violet: {
    border: "border-violet-500/20 hover:border-violet-500/40",
    glow: "hover:shadow-violet-500/5",
    iconBg: "bg-violet-500/10",
    iconColor: "text-violet-400",
    btnClass:
      "bg-gradient-to-r from-violet-600 to-violet-500 hover:from-violet-500 hover:to-violet-400",
    checkColor: "text-violet-400",
  },
  emerald: {
    border: "border-emerald-500/30 hover:border-emerald-500/50",
    glow: "hover:shadow-emerald-500/5",
    iconBg: "bg-emerald-500/10",
    iconColor: "text-emerald-400",
    btnClass: "btn-gradient-emerald text-black",
    checkColor: "text-emerald-400",
  },
  amber: {
    border: "border-amber-500/20 hover:border-amber-500/40",
    glow: "hover:shadow-amber-500/5",
    iconBg: "bg-amber-500/10",
    iconColor: "text-amber-400",
    btnClass:
      "bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-black",
    checkColor: "text-amber-400",
  },
};

export default function PricingSection() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section id="precios" className="py-20 sm:py-28 relative" ref={ref}>
      {/* Background */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-emerald-500/3 rounded-full blur-[200px]" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-14"
        >
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4">
            Elige tu <span className="gradient-text-emerald">Modelo</span>
          </h2>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">
            Cada negocio es diferente. Estos son referentes aproximados — la
            cotización final depende de la complejidad, APIs y servicios externos
            que necesites integrar.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 items-stretch">
          {tiers.map((tier, index) => {
            const styles = accentStyles[tier.accentColor];
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 40 }}
                animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.6, delay: index * 0.15 }}
                className={`relative p-6 sm:p-8 rounded-2xl border ${styles.border} bg-[#111118] transition-all duration-300 hover:shadow-lg ${styles.glow} flex flex-col ${
                  tier.recommended ? "md:-mt-4 md:mb-0" : ""
                }`}
              >
                {/* Recommended badge */}
                {tier.recommended && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-gradient-to-r from-emerald-500 to-emerald-400 text-black text-xs font-bold uppercase tracking-wider">
                    Recomendado
                  </div>
                )}

                {/* Icon + Title */}
                <div className="flex items-center gap-3 mb-4">
                  <div
                    className={`w-10 h-10 rounded-xl ${styles.iconBg} flex items-center justify-center`}
                  >
                    <tier.icon className={`w-5 h-5 ${styles.iconColor}`} />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-slate-100">
                      {tier.name}
                    </h3>
                    <p className="text-xs text-slate-500">{tier.subtitle}</p>
                  </div>
                </div>

                {/* Price Reference */}
                <div className="mb-4">
                  <span className="text-3xl sm:text-4xl font-bold text-slate-100">
                    {tier.price}
                  </span>
                  <div className="text-slate-500 text-sm mt-1">
                    {tier.priceCOP}
                  </div>
                  <p className="text-slate-500 text-xs mt-1 italic">
                    Precio referencial aproximado
                  </p>
                </div>

                <p className="text-slate-400 text-sm mb-6">
                  {tier.description}
                </p>

                {/* Features */}
                <ul className="space-y-3 mb-8 flex-1">
                  {tier.features.map((feature, fi) => (
                    <li key={fi} className="flex items-start gap-2">
                      <Check
                        className={`w-4 h-4 ${styles.checkColor} mt-0.5 shrink-0`}
                      />
                      <span className="text-sm text-slate-300">{feature}</span>
                    </li>
                  ))}
                </ul>

                {/* CTA */}
                <a href="#contacto" className="mt-auto">
                  <Button
                    className={`w-full ${styles.btnClass} font-semibold py-5 h-auto text-base transition-all cursor-pointer`}
                  >
                    {tier.cta}
                    <ArrowRight className="w-4 h-4 ml-1" />
                  </Button>
                </a>
              </motion.div>
            );
          })}
        </div>

        {/* Disclaimer */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 1 } : {}}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="text-center text-slate-500 text-sm mt-10 max-w-2xl mx-auto"
        >
          Los precios finales varían según las APIs, servicios de terceros y la
          complejidad de cada integración. Agenda una llamada y te doy una
          cotización exacta en minutos.
        </motion.p>
      </div>
    </section>
  );
}
