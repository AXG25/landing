"use client";

import { motion, useInView } from "framer-motion";
import { useRef, useState } from "react";
import {
  Check,
  ArrowRight,
  Zap,
  Rocket,
  Crown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

const tiers = [
  {
    name: "Impulso",
    subtitle: "Implementación Única",
    price: "$997",
    period: "USD",
    description: "Automatización puntual para un proceso específico",
    icon: Zap,
    accentColor: "violet" as const,
    features: [
      "1 automatización completa (n8n o chatbot)",
      "Integración con tus herramientas actuales",
      "Documentación y capacitación",
      "30 días de soporte incluido",
    ],
    cta: "Empezar Ahora",
    priceId: "price_impulso",
    recommended: false,
  },
  {
    name: "Aceleración",
    subtitle: "Retainer Mensual",
    price: "$497",
    period: "USD/mes",
    description:
      "Mantenimiento, optimización y nuevas automatizaciones cada mes",
    icon: Rocket,
    accentColor: "emerald" as const,
    features: [
      "Todo del Tier 1 (cada mes)",
      "2 automatizaciones nuevas al mes",
      "Monitoreo y optimización continua",
      "Soporte prioritario",
      "Reportes mensuales de rendimiento",
    ],
    cta: "Acelerar Mi Negocio",
    priceId: "price_aceleracion",
    recommended: true,
  },
  {
    name: "Dominio",
    subtitle: "Full Stack Agency",
    price: "$1,497",
    period: "USD/mes",
    description:
      "Tu equipo de automatización completo. Delegamos y escalamos por ti",
    icon: Crown,
    accentColor: "amber" as const,
    features: [
      "Automatizaciones ilimitadas",
      "Desarrollo web y apps internas",
      "Chatbots avanzados con IA",
      "Estrategia de automatización completa",
      "Soporte dedicado 24/7",
      "Reuniones semanales de seguimiento",
    ],
    cta: "Dominar Ahora",
    priceId: "price_dominio",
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
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);
  const { toast } = useToast();

  const handleCheckout = async (priceId: string, planName: string) => {
    setLoadingPlan(planName);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ priceId, planName }),
      });
      const data = await res.json();
      if (data.url) {
        toast({
          title: "Redirigiendo a checkout",
          description: `Plan ${planName} — Serás redirigido a Stripe para completar el pago.`,
        });
        // In production: window.location.href = data.url;
      }
    } catch {
      toast({
        title: "Redirigiendo a checkout",
        description: `Plan ${planName} — Conectando con el sistema de pagos...`,
      });
    } finally {
      setLoadingPlan(null);
    }
  };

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
            Inversión Que{" "}
            <span className="gradient-text-emerald">Se Paga Sola</span>
          </h2>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">
            Elige el plan que se adapte a tu momento. Cada uno diseñado para
            multiplicar tu ROI.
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

                {/* Price */}
                <div className="mb-4">
                  <span className="text-4xl sm:text-5xl font-bold text-slate-100">
                    {tier.price}
                  </span>
                  <span className="text-slate-500 text-sm ml-1">
                    {tier.period}
                  </span>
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
                <Button
                  onClick={() => handleCheckout(tier.priceId, tier.name)}
                  disabled={loadingPlan === tier.name}
                  className={`w-full ${styles.btnClass} font-semibold py-5 h-auto text-base transition-all cursor-pointer disabled:opacity-50`}
                >
                  {loadingPlan === tier.name
                    ? "Procesando..."
                    : tier.cta}
                  <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
