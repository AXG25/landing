"use client";

import { motion, useInView } from "framer-motion";
import { useRef, useEffect, useState } from "react";
import { Quote, Users, Clock, DollarSign } from "lucide-react";

const testimonials = [
  {
    quote:
      "Aumentamos la tasa de asistencia en un 40% en el primer mes",
    name: "Dr. Carlos M.",
    business: "Clínica Médica",
    metric: "+40%",
    metricLabel: "asistencia",
  },
  {
    quote:
      "Recuperamos 3 horas diarias que ahora dedicamos a ventas reales",
    name: "María L.",
    business: "Agencia de Marketing",
    metric: "3 hrs",
    metricLabel: "diarias recuperadas",
  },
  {
    quote:
      "De 15 leads perdidos a 0. La automatización nos pagó en la primera semana",
    name: "Roberto S.",
    business: "E-commerce",
    metric: "0",
    metricLabel: "leads perdidos",
  },
  {
    quote:
      "Teníamos 200+ tickets sin responder. Ahora el 80% se resuelve solo",
    name: "Ana P.",
    business: "SaaS",
    metric: "80%",
    metricLabel: "auto-resolución",
  },
];

const stats = [
  { icon: Users, value: 15, suffix: "+", label: "Negocios Transformados" },
  { icon: Clock, value: 10000, suffix: "+", label: "Horas Ahorradas" },
  { icon: DollarSign, value: 500, suffix: "K+", label: "Recuperados" },
];

function AnimatedStatCounter({
  value,
  suffix,
  isInView,
}: {
  value: number;
  suffix: string;
  isInView: boolean;
}) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!isInView) return;
    let start = 0;
    const end = value;
    const duration = 2000;
    const startTime = performance.now();

    function update(currentTime: number) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * end));
      if (progress < 1) {
        requestAnimationFrame(update);
      }
    }
    requestAnimationFrame(update);
  }, [isInView, value]);

  const formatNumber = (n: number) => {
    if (n >= 1000) return n.toLocaleString("en-US");
    return n.toString();
  };

  return (
    <span>
      {formatNumber(display)}
      {suffix}
    </span>
  );
}

export default function SocialProofSection() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section id="testimonios" className="py-20 sm:py-28 relative overflow-hidden" ref={ref}>
      {/* Background */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-violet-500/5 rounded-full blur-[150px]" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-14"
        >
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4">
            Resultados Que{" "}
            <span className="gradient-text">Hablan</span>
          </h2>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">
            No lo decimos nosotros, lo dicen los números y nuestros clientes
          </p>
        </motion.div>

        {/* Stats Row */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="grid grid-cols-3 gap-4 sm:gap-8 mb-14 max-w-3xl mx-auto"
        >
          {stats.map((stat, index) => (
            <div key={index} className="text-center">
              <stat.icon className="w-5 h-5 text-emerald-400 mx-auto mb-2" />
              <div className="text-2xl sm:text-3xl md:text-4xl font-bold text-emerald-400">
                <AnimatedStatCounter
                  value={stat.value}
                  suffix={stat.suffix}
                  isInView={isInView}
                />
              </div>
              <div className="text-xs sm:text-sm text-slate-500 mt-1">
                {stat.label}
              </div>
            </div>
          ))}
        </motion.div>

        {/* Testimonial Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {testimonials.map((testimonial, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.2 + index * 0.1 }}
              className="group relative p-6 rounded-2xl border border-white/5 bg-[#111118] hover:border-emerald-500/20 transition-all duration-300"
            >
              <Quote className="w-8 h-8 text-emerald-500/20 mb-3" />
              <p className="text-slate-300 text-base leading-relaxed mb-5">
                &ldquo;{testimonial.quote}&rdquo;
              </p>
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-semibold text-slate-200">
                    {testimonial.name}
                  </div>
                  <div className="text-sm text-slate-500">
                    {testimonial.business}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-emerald-400">
                    {testimonial.metric}
                  </div>
                  <div className="text-xs text-slate-500">
                    {testimonial.metricLabel}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
