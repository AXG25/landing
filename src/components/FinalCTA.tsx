"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { ArrowRight, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function FinalCTA() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section className="py-20 sm:py-28 relative" ref={ref}>
      {/* Background */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-emerald-500/8 rounded-full blur-[200px]" />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center p-8 sm:p-12 md:p-16 rounded-3xl border border-emerald-500/20 bg-[#111118] relative overflow-hidden"
        >
          {/* Decorative gradient */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 via-violet-500 to-emerald-500" />
          <div className="absolute -top-40 -right-40 w-[400px] h-[400px] bg-emerald-500/5 rounded-full blur-[100px]" />
          <div className="absolute -bottom-40 -left-40 w-[400px] h-[400px] bg-violet-500/5 rounded-full blur-[100px]" />

          <div className="relative">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-amber-500/20 bg-amber-500/5 text-amber-400 text-sm font-medium mb-6">
              <AlertTriangle className="w-4 h-4" />
              Urgente
            </div>

            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-5 leading-tight">
              Tu negocio puede estar perdiendo dinero{" "}
              <span className="gradient-text-emerald">en este momento</span>
            </h2>

            <p className="text-slate-400 text-lg max-w-2xl mx-auto mb-8 leading-relaxed">
              Cada día que esperas es un día de pérdidas. Agenda una llamada
              gratuita y descubre cómo detener la fuga. Sin compromiso, sin
              presión — solo información que podría transformar tu negocio.
            </p>

            <a href="#calculadora">
              <Button
                size="lg"
                className="btn-gradient-emerald pulse-glow text-black font-bold text-lg px-10 py-7 h-auto hover:opacity-90 transition-opacity cursor-pointer"
              >
                Agendar Llamada Gratuita
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </a>

            <p className="text-slate-600 text-sm mt-5">
              Sin compromiso. 30 minutos que pueden ahorrarte miles al año.
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
