"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { Clock, DollarSign, TrendingDown } from "lucide-react";

const painPoints = [
  {
    icon: Clock,
    title: "Leads que se enfrían",
    description:
      "Cada minuto sin respuesta es un cliente que se va con tu competencia. El 78% de los clientes elige quien responde primero.",
    color: "amber",
  },
  {
    icon: DollarSign,
    title: "Procesos manuales que sangran dinero",
    description:
      "Tú y tu equipo gastan horas en tareas repetitivas que una máquina hace en segundos. Es como pagarle a un cirujano para barrer el piso.",
    color: "amber",
  },
  {
    icon: TrendingDown,
    title: "No puedes escalar",
    description:
      "Más clientes significa más caos. No puedes contratar infinitamente, pero sí puedes automatizar infinitamente.",
    color: "amber",
  },
];

const colorMap: Record<string, { border: string; bg: string; icon: string; text: string }> = {
  amber: {
    border: "border-amber-500/20 hover:border-amber-500/40",
    bg: "bg-amber-500/10",
    icon: "text-amber-400",
    text: "text-amber-400",
  },
};

export default function PainPointsSection() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section id="pain-points" className="py-20 sm:py-28 relative" ref={ref}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-14"
        >
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4">
            ¿Te Suena <span className="text-amber-400">Familiar</span>?
          </h2>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">
            Estos son los síntomas de un negocio que está perdiendo dinero sin
            darse cuenta
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {painPoints.map((point, index) => {
            const colors = colorMap[point.color];
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 40 }}
                animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.6, delay: index * 0.15 }}
                className={`group relative p-6 rounded-2xl border ${colors.border} bg-[#111118] transition-all duration-300 hover:shadow-lg hover:shadow-amber-500/5`}
              >
                {/* Icon */}
                <div
                  className={`w-12 h-12 rounded-xl ${colors.bg} flex items-center justify-center mb-5`}
                >
                  <point.icon className={`w-6 h-6 ${colors.icon}`} />
                </div>

                <h3 className={`text-xl font-bold ${colors.text} mb-3`}>
                  {point.title}
                </h3>
                <p className="text-slate-400 leading-relaxed">
                  {point.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
