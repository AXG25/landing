"use client";

import type { MouseEvent } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { ArrowRight, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function HeroSection() {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springX = useSpring(mouseX, { stiffness: 130, damping: 16, mass: 0.45 });
  const springY = useSpring(mouseY, { stiffness: 130, damping: 16, mass: 0.45 });

  const orb1X = useTransform(springX, [-1, 1], [-90, 90]);
  const orb1Y = useTransform(springY, [-1, 1], [-60, 60]);
  const orb2X = useTransform(springX, [-1, 1], [70, -70]);
  const orb2Y = useTransform(springY, [-1, 1], [46, -46]);
  const orb3X = useTransform(springX, [-1, 1], [-50, 50]);
  const orb3Y = useTransform(springY, [-1, 1], [75, -75]);
  const gridX = useTransform(springX, [-1, 1], [-16, 16]);
  const gridY = useTransform(springY, [-1, 1], [-12, 12]);
  const gridRotate = useTransform(springX, [-1, 1], [-1.8, 1.8]);

  const handleMouseMove = (event: MouseEvent<HTMLElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    const normalizedX = ((event.clientX - bounds.left) / bounds.width) * 2 - 1;
    const normalizedY = ((event.clientY - bounds.top) / bounds.height) * 2 - 1;

    mouseX.set(normalizedX);
    mouseY.set(normalizedY);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <section
      className="relative min-h-screen flex items-center justify-center overflow-hidden"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {/* Animated gradient orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div style={{ x: orb1X, y: orb1Y }} className="absolute -top-40 -left-40">
          <motion.div
            animate={{
              x: [0, 100, -50, 0],
              y: [0, -80, 60, 0],
              scale: [1, 1.2, 0.9, 1],
            }}
            transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
            className="w-[600px] h-[600px] bg-emerald-500/10 rounded-full blur-[120px]"
          />
        </motion.div>
        <motion.div style={{ x: orb2X, y: orb2Y }} className="absolute -bottom-40 -right-40">
          <motion.div
            animate={{
              x: [0, -80, 50, 0],
              y: [0, 60, -40, 0],
              scale: [1, 0.9, 1.2, 1],
            }}
            transition={{ duration: 25, repeat: Infinity, ease: "easeInOut" }}
            className="w-[600px] h-[600px] bg-violet-500/10 rounded-full blur-[120px]"
          />
        </motion.div>
        <motion.div style={{ x: orb3X, y: orb3Y }} className="absolute top-1/3 right-1/4">
          <motion.div
            animate={{
              x: [0, 50, -30, 0],
              y: [0, -40, 50, 0],
            }}
            transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
            className="w-[400px] h-[400px] bg-amber-500/5 rounded-full blur-[100px]"
          />
        </motion.div>
      </div>

      {/* Grid pattern overlay */}
      <motion.div
        style={{ x: gridX, y: gridY, rotate: gridRotate }}
        className="absolute inset-0 grid-pattern pointer-events-none"
      />

      {/* Content */}
      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center pt-20 pb-16">
        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-6 inline-flex items-center gap-2 px-4 py-2 rounded-full border border-emerald-500/20 bg-emerald-500/5 text-emerald-400 text-sm font-medium"
        >
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          Automatización con IA que genera resultados
        </motion.div>

        {/* Main Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold leading-tight mb-6"
        >
          Tu negocio está perdiendo dinero{" "}
          <span className="gradient-text">cada minuto</span> que un lead espera
          respuesta
        </motion.h1>

        {/* Sub-headline */}
        <motion.p
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="text-lg sm:text-xl md:text-2xl text-amber-400 font-semibold mb-4 max-w-3xl mx-auto"
        >
          Puedes tener un trabajador más eficiente que no duerme, ni come, ni
          pide vacaciones... por menos de la mitad de su salario
        </motion.p>

        {/* Secondary text */}
        <motion.p
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.3 }}
          className="text-base sm:text-lg text-slate-400 max-w-2xl mx-auto mb-10"
        >
          Deja de perder clientes, tiempo y dinero por procesos lentos.
          Automatiza tu operación con empleados digitales que trabajan 24/7 sin
          errores.
        </motion.p>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.4 }}
          className="flex flex-col sm:flex-row gap-4 justify-center items-stretch sm:items-center"
        >
          <a href="#calculadora" className="w-full sm:w-auto">
            <Button
              size="lg"
              className="w-full sm:w-auto btn-gradient-emerald pulse-glow text-black font-bold text-sm sm:text-base px-4 sm:px-8 py-6 h-auto hover:opacity-90 transition-opacity cursor-pointer whitespace-normal text-center"
            >
              Descubre Cuánto Dinero Estás Perdiendo
              <ArrowRight className="w-5 h-5 ml-1 shrink-0" />
            </Button>
          </a>
          <a href="#soluciones" className="w-full sm:w-auto">
            <Button
              variant="ghost"
              size="lg"
              className="w-full sm:w-auto text-slate-400 hover:text-emerald-400 text-sm sm:text-base px-4 sm:px-8 py-6 h-auto cursor-pointer"
            >
              Ver Soluciones
            </Button>
          </a>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5, duration: 1 }}
          className="mt-16"
        >
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          >
            <ChevronDown className="w-6 h-6 text-slate-600 mx-auto" />
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
