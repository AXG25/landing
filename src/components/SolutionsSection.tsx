"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import {
  TrendingUp,
  Users,
  Headphones,
  CalendarCheck,
  Sparkles,
} from "lucide-react";

const solutions = [
  {
    icon: TrendingUp,
    title: "Ventas",
    antes:
      "Leads sin seguimiento, respuestas tardías, oportunidades perdidas",
    despues:
      "Respuesta instantánea 24/7, seguimiento automático, cierre más rápido",
    kpis: "+60% tasa de respuesta, -80% tiempo de cierre, +40% conversión",
    youtubeId: "dQw4w9WgXcQ",
    accentColor: "emerald" as const,
  },
  {
    icon: Users,
    title: "Gestión Humana",
    antes:
      "Solicitudes de vacaciones perdidas, aprobaciones lentas, proceso manual y confuso",
    despues:
      "Aprobación inteligente de vacaciones 24/7, seguimiento automático, equipo enfocado en lo estratégico",
    kpis: "+80% velocidad de aprobación, -90% solicitudes perdidas, +60% satisfacción del equipo",
    youtubeId: "bJuBYyWzlu0",
    accentColor: "violet" as const,
  },
  {
    icon: CalendarCheck,
    title: "Asistencia y Agendamiento",
    antes:
      "Citas perdidas, recordatorios manuales, no-shows constantes",
    despues:
      "Agenda automática, recordatorios inteligentes, tasa de asistencia del 95%",
    kpis: "+40% asistencia, -90% no-shows, 100% disponibilidad de agenda",
    youtubeId: "43xaS9VUqZc",
    accentColor: "emerald" as const,
  },
  {
    icon: Sparkles,
    title: "Creación de Contenido",
    antes:
      "Sin tiempo para crear, contenido inconsistente, presencia digital débil",
    despues:
      "Publicaciones automáticas, contenido de calidad constante, presencia digital magnética",
    kpis: "+300% volumen de contenido, +150% engagement, 0 horas de tu tiempo",
    youtubeId: "HMfuoOHVOoM",
    accentColor: "violet" as const,
  },
];

const accentMap = {
  emerald: {
    border: "border-emerald-500/20 hover:border-emerald-500/40",
    glow: "hover:shadow-emerald-500/10",
    iconBg: "bg-emerald-500/10",
    iconColor: "text-emerald-400",
    antesBg: "bg-amber-500/5",
    antesBorder: "border-amber-500/10",
    despuesBg: "bg-emerald-500/5",
    despuesBorder: "border-emerald-500/10",
    kpiBg: "bg-emerald-500/5",
    kpiBorder: "border-emerald-500/10",
    kpiText: "text-emerald-400",
  },
  violet: {
    border: "border-violet-500/20 hover:border-violet-500/40",
    glow: "hover:shadow-violet-500/10",
    iconBg: "bg-violet-500/10",
    iconColor: "text-violet-400",
    antesBg: "bg-amber-500/5",
    antesBorder: "border-amber-500/10",
    despuesBg: "bg-violet-500/5",
    despuesBorder: "border-violet-500/10",
    kpiBg: "bg-violet-500/5",
    kpiBorder: "border-violet-500/10",
    kpiText: "text-violet-400",
  },
};

export default function SolutionsSection() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section id="soluciones" className="py-20 sm:py-28 relative" ref={ref}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-14"
        >
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4">
            Soluciones Que{" "}
            <span className="gradient-text">Transforman Tu Operación</span>
          </h2>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">
            Antes era caos. Después es paz. Mira cómo lo hacemos.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {solutions.map((solution, index) => {
            const colors = accentMap[solution.accentColor];
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 40 }}
                animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.6, delay: index * 0.15 }}
                className={`group relative p-6 rounded-2xl border ${colors.border} bg-[#111118] transition-all duration-300 hover:shadow-lg ${colors.glow}`}
              >
                {/* Header */}
                <div className="flex items-center gap-3 mb-5">
                  <div
                    className={`w-10 h-10 rounded-xl ${colors.iconBg} flex items-center justify-center`}
                  >
                    <solution.icon className={`w-5 h-5 ${colors.iconColor}`} />
                  </div>
                  <h3 className="text-xl font-bold text-slate-100">
                    {solution.title}
                  </h3>
                </div>

                {/* Video YouTube */}
                <div className="relative aspect-video mb-5 rounded-xl bg-gradient-to-br from-[#1a1a2e] to-[#0d0d14] border border-white/5 overflow-hidden">
                  <iframe
                    className="absolute inset-0 h-full w-full"
                    src={`https://www.youtube-nocookie.com/embed/${solution.youtubeId}?rel=0&modestbranding=1&playsinline=1`}
                    title={`Demo de ${solution.title}`}
                    loading="lazy"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                  />
                </div>

                {/* Antes / Después */}
                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div
                    className={`p-3 rounded-xl border ${colors.antesBorder} ${colors.antesBg}`}
                  >
                    <div className="text-xs font-semibold text-amber-400 uppercase tracking-wider mb-1">
                      Antes
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      {solution.antes}
                    </p>
                  </div>
                  <div
                    className={`p-3 rounded-xl border ${colors.despuesBorder} ${colors.despuesBg}`}
                  >
                    <div className="text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-1">
                      Después
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      {solution.despues}
                    </p>
                  </div>
                </div>

                {/* KPIs */}
                <div
                  className={`p-3 rounded-xl border ${colors.kpiBorder} ${colors.kpiBg}`}
                >
                  <div className="text-xs font-medium text-slate-500 mb-1">
                    Resultados comprobados:
                  </div>
                  <p className={`text-sm font-semibold ${colors.kpiText}`}>
                    {solution.kpis}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
