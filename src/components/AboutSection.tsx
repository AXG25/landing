"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import {
  Code2,
  Server,
  Workflow,
  Database,
  Brain,
  Container,
} from "lucide-react";

const techStack = [
  {
    icon: Code2,
    name: "React & Next.js",
    tagline: "Interfaces que convierten",
    color: "emerald" as const,
  },
  {
    icon: Server,
    name: "Express.js",
    tagline: "APIs que nunca fallan",
    color: "violet" as const,
  },
  {
    icon: Workflow,
    name: "n8n",
    tagline: "Orquestación de automatizaciones",
    color: "emerald" as const,
  },
  {
    icon: Database,
    name: "PostgreSQL",
    tagline: "Datos seguros y rápidos",
    color: "violet" as const,
  },
  {
    icon: Brain,
    name: "OpenAI / LLMs",
    tagline: "Inteligencia que aprende",
    color: "emerald" as const,
  },
  {
    icon: Container,
    name: "Docker",
    tagline: "Despliegue sin sorpresas",
    color: "violet" as const,
  },
];

const colorStyles = {
  emerald: {
    iconBg: "bg-emerald-500/10",
    iconColor: "text-emerald-400",
    border: "border-emerald-500/10",
  },
  violet: {
    iconBg: "bg-violet-500/10",
    iconColor: "text-violet-400",
    border: "border-violet-500/10",
  },
};

export default function AboutSection() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section id="sobre-mi" className="py-20 sm:py-28 relative" ref={ref}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-14"
        >
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4">
            Sobre el{" "}
            <span className="gradient-text">Arquitecto</span>
          </h2>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">
            La garantía de que tu sistema no se romperá
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
          {/* Text Column */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="space-y-6"
          >
            <div className="p-6 rounded-2xl border border-white/5 bg-[#111118]">
              <p className="text-slate-300 text-lg leading-relaxed">
                No soy un vendedor que aprendió a usar una herramienta. Soy un{" "}
                <span className="text-emerald-400 font-semibold">
                  ingeniero que construye sistemas que no fallan
                </span>
                . Cada automatización que diseño está respaldada por años de
                experiencia en desarrollo de software robusto y escalable.
              </p>
            </div>
            <div className="p-6 rounded-2xl border border-white/5 bg-[#111118]">
              <p className="text-slate-300 text-lg leading-relaxed">
                Mi stack técnico no es solo una lista de herramientas — es tu{" "}
                <span className="text-violet-400 font-semibold">
                  garantía de que la solución funcionará hoy, mañana y cuando tu
                  negocio crezca 10x
                </span>
                .
              </p>
            </div>
          </motion.div>

          {/* Tech Stack Column */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="grid grid-cols-1 sm:grid-cols-2 gap-4"
          >
            {techStack.map((tech, index) => {
              const styles = colorStyles[tech.color];
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={isInView ? { opacity: 1, scale: 1 } : {}}
                  transition={{ duration: 0.4, delay: 0.4 + index * 0.1 }}
                  className={`group p-4 rounded-xl border ${styles.border} bg-[#111118] hover:bg-[#15151f] transition-all duration-300`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-9 h-9 rounded-lg ${styles.iconBg} flex items-center justify-center shrink-0`}
                    >
                      <tech.icon className={`w-4 h-4 ${styles.iconColor}`} />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-slate-200">
                        {tech.name}
                      </div>
                      <div className="text-xs text-slate-500">
                        {tech.tagline}
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
