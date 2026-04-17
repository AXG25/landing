"use client";

import { useState } from "react";
import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { Send, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ContactSection() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  const [formData, setFormData] = useState({
    name: "",
    company: "",
    bottleneck: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Acá ponés tu número de WhatsApp con código de área (ej: 5491123456789 para Argentina, 34600000000 para España, etc)
    const phoneNumber = "1234567890"; // TODO: REPLACE WITH ACTUAL NUMBER
    
    const message = `¡Hola! Vengo de la landing page y quiero agendar una llamada.
    
*Nombre:* ${formData.name}
*Empresa:* ${formData.company}
*Mi mayor cuello de botella actual es:* ${formData.bottleneck}`;

    const waLink = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
    
    window.open(waLink, '_blank');
  };

  return (
    <section id="contacto" className="py-20 bg-black relative" ref={ref}>
      {/* Decorative Blur */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-emerald-500/5 rounded-full blur-[150px]" />
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center mb-12 sm:mb-16">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={isInView ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center justify-center p-3 sm:p-4 rounded-2xl bg-emerald-500/10 text-emerald-400 mb-6"
          >
            <Phone className="w-8 h-8 sm:w-10 sm:h-10" />
          </motion.div>
          <motion.h2
            initial={{ opacity: 0, y: 30 }}
            animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4"
          >
            Hablemos de tu <span className="gradient-text-emerald">crecimiento</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-slate-400 text-base sm:text-lg max-w-2xl mx-auto"
          >
            Completa estos datos y te llevaré directo a mi WhatsApp para coordinar los detalles de nuestra llamada. Sin fricción.
          </motion.p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="bg-[#111118] border border-white/5 rounded-3xl p-6 sm:p-10 shadow-2xl"
        >
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label htmlFor="name" className="text-sm font-medium text-slate-300">
                  Tu nombre *
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500/50 transition-all font-sans text-base"
                  placeholder="Ej: Elon Musk"
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="company" className="text-sm font-medium text-slate-300">
                  Tu empresa o proyecto *
                </label>
                <input
                  type="text"
                  id="company"
                  name="company"
                  required
                  value={formData.company}
                  onChange={handleChange}
                  className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500/50 transition-all font-sans text-base"
                  placeholder="Ej: Tesla Solutions"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="bottleneck" className="text-sm font-medium text-slate-300">
                ¿Cuál es tu mayor pérdida de tiempo/dinero hoy? *
              </label>
              <textarea
                id="bottleneck"
                name="bottleneck"
                required
                value={formData.bottleneck}
                onChange={handleChange}
                rows={4}
                className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500/50 transition-all resize-none font-sans text-base"
                placeholder="Ej: Mi equipo pasa 4 horas al día respondiendo las mismas preguntas en WhatsApp y perdemos ventas por demorar..."
              />
            </div>

            <Button
              type="submit"
              className="w-full btn-gradient-emerald text-black font-bold text-lg h-14 rounded-xl cursor-pointer"
            >
              <Send className="w-5 h-5 mr-2" />
              Ir a WhatsApp para Agendar
            </Button>
            <p className="text-center text-slate-500 text-sm mt-4">
              Al enviar, se abrirá tu WhatsApp con un mensaje pre-armado.
            </p>
          </form>
        </motion.div>
      </div>
    </section>
  );
}
