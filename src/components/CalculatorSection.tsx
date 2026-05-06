"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, useInView, animate } from "framer-motion";
import {
  Calculator,
  DollarSign,
  TrendingUp,
  ArrowRight,
  AlertTriangle,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";

function AnimatedCounter({
  value,
  prefix = "$",
  suffix = "",
  duration = 1.2,
}: {
  value: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
}) {
  const [display, setDisplay] = useState(0);
  const prevValue = useRef(value);

  useEffect(() => {
    const controls = animate(prevValue.current, value, {
      duration,
      ease: "easeOut",
      onUpdate: (v) => setDisplay(v),
    });
    prevValue.current = value;
    return () => controls.stop();
  }, [value, duration]);

  return (
    <span>
      {prefix}
      {Math.round(display).toLocaleString("en-US")}
      {suffix}
    </span>
  );
}

type TabMode = "fuga" | "potencial";

export default function CalculatorSection() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  const [activeTab, setActiveTab] = useState<TabMode>("fuga");

  // Fuga de Capital inputs
  const [salary, setSalary] = useState(540);
  const [manualHours, setManualHours] = useState(4);
  const [lostLeads, setLostLeads] = useState(0);
  const [clientValue, setClientValue] = useState(10);

  // Potencial de Ganancias inputs
  const [currentRevenue, setCurrentRevenue] = useState(5000);
  const [conversionRate, setConversionRate] = useState(15);
  const [monthlyLeads, setMonthlyLeads] = useState(50);
  const [avgTicket, setAvgTicket] = useState(300);

  const fugaCalc = useCallback(() => {
    const estimatedInvestment = 1920;
    const hourlyRate = salary / 160;
    const annualManualCost = hourlyRate * manualHours * 22 * 12;
    const lostRevenue = lostLeads * clientValue * 12;
    const autoCost = estimatedInvestment;
    const savings = annualManualCost - autoCost;
    const totalLeak = annualManualCost + lostRevenue;
    const recoveredRevenue = lostRevenue * 0.7;
    const roi = ((savings + recoveredRevenue) / estimatedInvestment) * 100;

    return {
      annualManualCost,
      lostRevenue,
      autoCost,
      savings,
      totalLeak,
      roi,
      recoveredRevenue,
    };
  }, [salary, manualHours, lostLeads, clientValue]);

  const potencialCalc = useCallback(() => {
    // Current state
    const currentConversions = Math.floor(monthlyLeads * (conversionRate / 100));
    const currentMonthlyRevenue = currentConversions * avgTicket;
    const currentAnnualRevenue = currentMonthlyRevenue * 12;

    // With automation: instant response increases conversion by 40-60%
    const autoConversionRate = Math.min(conversionRate * 1.5, 95); // 50% boost, capped at 95%
    const autoConversions = Math.floor(monthlyLeads * (autoConversionRate / 100));
    const autoMonthlyRevenue = autoConversions * avgTicket;
    const autoAnnualRevenue = autoMonthlyRevenue * 12;

    // Time recovered lets you handle 30% more leads
    const boostedLeads = Math.floor(monthlyLeads * 1.3);
    const boostedConversions = Math.floor(
      boostedLeads * (autoConversionRate / 100)
    );
    const boostedMonthlyRevenue = boostedConversions * avgTicket;
    const boostedAnnualRevenue = boostedMonthlyRevenue * 12;

    const additionalRevenue = boostedAnnualRevenue - currentAnnualRevenue;
    const revenueMultiplier = currentAnnualRevenue > 0 ? boostedAnnualRevenue / currentAnnualRevenue : 1;

    return {
      currentAnnualRevenue,
      autoAnnualRevenue,
      boostedAnnualRevenue,
      additionalRevenue,
      revenueMultiplier,
      currentConversions,
      autoConversions,
      boostedConversions,
      autoConversionRate,
    };
  }, [currentRevenue, conversionRate, monthlyLeads, avgTicket]);

  const calc = fugaCalc();
  const pCalc = potencialCalc();
  const maxBar = Math.max(calc.annualManualCost, calc.lostRevenue, calc.totalLeak);
  const maxPotBar = Math.max(
    pCalc.currentAnnualRevenue,
    pCalc.boostedAnnualRevenue
  );

  return (
    <section id="calculadora" className="py-20 sm:py-28 relative overflow-hidden" ref={ref}>
      {/* Background accent */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-emerald-500/5 rounded-full blur-[150px]" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-10"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-emerald-500/20 bg-emerald-500/5 text-emerald-400 text-sm font-medium mb-4">
            <Calculator className="w-4 h-4" />
            Calculadora Interactiva
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4">
            <span className="gradient-text-emerald">Calculadora</span> de
            Impacto
          </h2>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">
            Descubre cuánto dinero pierdes y cuánto más podrías ganar con
            automatización
          </p>
        </motion.div>

        {/* Tab Switcher */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="flex justify-center mb-10"
        >
          <div className="inline-flex p-1 rounded-xl bg-[#111118] border border-white/5">
            <button
              onClick={() => setActiveTab("fuga")}
              className={`px-5 py-2.5 rounded-lg text-sm font-semibold transition-all duration-300 cursor-pointer ${
                activeTab === "fuga"
                  ? "bg-red-500/10 text-red-400 border border-red-500/20"
                  : "text-slate-500 hover:text-slate-300 border border-transparent"
              }`}
            >
              <AlertTriangle className="w-4 h-4 inline mr-2" />
              Fuga de Capital
            </button>
            <button
              onClick={() => setActiveTab("potencial")}
              className={`px-5 py-2.5 rounded-lg text-sm font-semibold transition-all duration-300 cursor-pointer ${
                activeTab === "potencial"
                  ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                  : "text-slate-500 hover:text-slate-300 border border-transparent"
              }`}
            >
              <Sparkles className="w-4 h-4 inline mr-2" />
              Potencial de Ganancias
            </button>
          </div>
        </motion.div>

        {/* FUGA DE CAPITAL TAB */}
        {activeTab === "fuga" && (
          <motion.div
            key="fuga"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ duration: 0.4 }}
            className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12"
          >
            {/* Inputs Column */}
            <div className="space-y-8">
              {/* Salary Input */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-slate-300">
                    Sueldo promedio mensual de un empleado
                  </label>
                  <div className="flex items-center gap-1">
                    <span className="text-emerald-400 text-sm">$</span>
                    <Input
                      type="number"
                      value={salary}
                      onChange={(e) =>
                        setSalary(Number(e.target.value) || 0)
                      }
                      className="w-28 h-8 text-right text-sm bg-[#111118] border-emerald-500/20 focus:border-emerald-500/40 text-emerald-400"
                    />
                    <span className="text-slate-500 text-sm">USD</span>
                  </div>
                </div>
                <Slider
                  value={[salary]}
                  onValueChange={(v) => setSalary(v[0])}
                  min={10}
                  max={5000}
                  step={10}
                  className="[&_[data-slot=slider-track]]:bg-[#1e1e2e] [&_[data-slot=slider-range]]:bg-emerald-500 [&_[data-slot=slider-thumb]]:border-emerald-500 [&_[data-slot=slider-thumb]]:bg-[#0a0a0f]"
                />
              </div>

              {/* Manual Hours Input */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-slate-300">
                    Horas manuales por día en tareas repetitivas
                  </label>
                  <div className="flex items-center gap-1">
                    <Input
                      type="number"
                      value={manualHours}
                      onChange={(e) =>
                        setManualHours(
                          Math.min(12, Number(e.target.value) || 0)
                        )
                      }
                      className="w-20 h-8 text-right text-sm bg-[#111118] border-emerald-500/20 focus:border-emerald-500/40 text-emerald-400"
                    />
                    <span className="text-slate-500 text-sm">hrs</span>
                  </div>
                </div>
                <Slider
                  value={[manualHours]}
                  onValueChange={(v) => setManualHours(v[0])}
                  min={1}
                  max={12}
                  step={0.5}
                  className="[&_[data-slot=slider-track]]:bg-[#1e1e2e] [&_[data-slot=slider-range]]:bg-emerald-500 [&_[data-slot=slider-thumb]]:border-emerald-500 [&_[data-slot=slider-thumb]]:bg-[#0a0a0f]"
                />
              </div>

              {/* Lost Leads Input */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-slate-300">
                    Leads perdidos al mes por lentitud
                  </label>
                  <div className="flex items-center gap-1">
                    <Input
                      type="number"
                      value={lostLeads}
                      onChange={(e) =>
                        setLostLeads(Number(e.target.value) || 0)
                      }
                      className="w-20 h-8 text-right text-sm bg-[#111118] border-amber-500/20 focus:border-amber-500/40 text-amber-400"
                    />
                    <span className="text-slate-500 text-sm">leads</span>
                  </div>
                </div>
                <Slider
                  value={[lostLeads]}
                  onValueChange={(v) => setLostLeads(v[0])}
                  min={0}
                  max={100}
                  step={1}
                  className="[&_[data-slot=slider-track]]:bg-[#1e1e2e] [&_[data-slot=slider-range]]:bg-amber-500 [&_[data-slot=slider-thumb]]:border-amber-500 [&_[data-slot=slider-thumb]]:bg-[#0a0a0f]"
                />
              </div>

              {/* Client Value Input */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-slate-300">
                    Valor promedio por cliente
                  </label>
                  <div className="flex items-center gap-1">
                    <span className="text-emerald-400 text-sm">$</span>
                    <Input
                      type="number"
                      value={clientValue}
                      onChange={(e) =>
                        setClientValue(Number(e.target.value) || 0)
                      }
                      className="w-28 h-8 text-right text-sm bg-[#111118] border-emerald-500/20 focus:border-emerald-500/40 text-emerald-400"
                    />
                    <span className="text-slate-500 text-sm">USD</span>
                  </div>
                </div>
                <Slider
                  value={[clientValue]}
                  onValueChange={(v) => setClientValue(v[0])}
                  min={50}
                  max={5000}
                  step={50}
                  className="[&_[data-slot=slider-track]]:bg-[#1e1e2e] [&_[data-slot=slider-range]]:bg-emerald-500 [&_[data-slot=slider-thumb]]:border-emerald-500 [&_[data-slot=slider-thumb]]:bg-[#0a0a0f]"
                />
              </div>
            </div>

            {/* Results Column */}
            <div className="space-y-6">
              {/* Total Leak - Big Number */}
              <div className="relative p-6 sm:p-8 rounded-2xl border border-red-500/20 bg-[#111118] glow-amber overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/5 rounded-full blur-[60px]" />
                <div className="relative">
                  <div className="flex items-center gap-2 text-red-400 text-sm font-medium mb-2">
                    <AlertTriangle className="w-4 h-4" />
                    TU FUGA DE CAPITAL ANUAL
                  </div>
                  <div className="text-4xl sm:text-5xl md:text-6xl font-bold text-red-400">
                    <AnimatedCounter value={calc.totalLeak} />
                  </div>
                  <p className="text-slate-500 text-sm mt-2">
                    Ese dinero se escapa cada año sin que te des cuenta de todo lo que podrías ahorrar con nuestras automatizaciones
                  </p>
                </div>
              </div>

              {/* Comparison Bars */}
              <div className="p-6 rounded-2xl border border-white/5 bg-[#111118]">
                <h4 className="text-sm font-medium text-slate-400 mb-4">
                  Comparativa Anual
                </h4>

                <div className="mb-4">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-slate-400">
                      Sin Automatización
                    </span>
                    <span className="text-red-400 font-medium">
                      <AnimatedCounter value={calc.annualManualCost} prefix="-$" />
                    </span>
                  </div>
                  <div className="h-3 bg-[#1e1e2e] rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={
                        isInView
                          ? {
                              width: `${Math.min(100, (calc.annualManualCost / maxBar) * 100)}%`,
                            }
                          : {}
                      }
                      transition={{ duration: 1, ease: "easeOut" }}
                      className="h-full rounded-full bg-gradient-to-r from-red-500 to-amber-500"
                    />
                  </div>
                </div>

                <div className="mb-4">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-slate-400">
                      Con Automatización
                    </span>
                    <span className="text-emerald-400 font-medium">
                      <AnimatedCounter value={calc.savings} prefix="+$" />
                    </span>
                  </div>
                  <div className="h-3 bg-[#1e1e2e] rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={
                        isInView
                          ? {
                              width: `${Math.min(100, (calc.savings / maxBar) * 100)}%`,
                            }
                          : {}
                      }
                      transition={{
                        duration: 1,
                        ease: "easeOut",
                        delay: 0.2,
                      }}
                      className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-emerald-400"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-slate-400">
                      Ingresos perdidos por leads
                    </span>
                    <span className="text-amber-400 font-medium">
                      <AnimatedCounter value={calc.lostRevenue} />
                    </span>
                  </div>
                  <div className="h-3 bg-[#1e1e2e] rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={
                        isInView
                          ? {
                              width: `${Math.min(100, (calc.lostRevenue / maxBar) * 100)}%`,
                            }
                          : {}
                      }
                      transition={{
                        duration: 1,
                        ease: "easeOut",
                        delay: 0.4,
                      }}
                      className="h-full rounded-full bg-gradient-to-r from-amber-500 to-amber-400"
                    />
                  </div>
                </div>
              </div>

              {/* Breakdown Cards */}
              <div className="grid grid-cols-3 gap-3">
                <div className="p-4 rounded-xl border border-white/5 bg-[#111118] text-center">
                  <DollarSign className="w-5 h-5 text-red-400 mx-auto mb-1" />
                  <div className="text-xs text-slate-500 mb-1">
                    Costo manual
                  </div>
                  <div className="text-sm font-bold text-slate-200">
                    <AnimatedCounter value={calc.annualManualCost} />
                  </div>
                </div>
                <div className="p-4 rounded-xl border border-white/5 bg-[#111118] text-center">
                  <TrendingUp className="w-5 h-5 text-emerald-400 mx-auto mb-1" />
                  <div className="text-xs text-slate-500 mb-1">
                    Ahorro potencial
                  </div>
                  <div className="text-sm font-bold text-emerald-400">
                    <AnimatedCounter value={calc.savings} />
                  </div>
                </div>
                <div className="p-4 rounded-xl border border-white/5 bg-[#111118] text-center">
                  <Calculator className="w-5 h-5 text-violet-400 mx-auto mb-1" />
                  <div className="text-xs text-slate-500 mb-1">ROI</div>
                  <div className="text-sm font-bold text-violet-400">
                    <AnimatedCounter
                      value={calc.roi}
                      prefix=""
                      suffix="%"
                    />
                  </div>
                </div>
              </div>

              {/* CTA */}
              <a href="#contacto">
                <Button
                  size="lg"
                  className="w-full btn-gradient-emerald pulse-glow text-black font-bold text-base py-6 h-auto hover:opacity-90 transition-opacity cursor-pointer"
                >
                  Quiero Detener Esta Fuga
                  <ArrowRight className="w-5 h-5 ml-1" />
                </Button>
              </a>
            </div>
          </motion.div>
        )}

        {/* POTENCIAL DE GANANCIAS TAB */}
        {activeTab === "potencial" && (
          <motion.div
            key="potencial"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.4 }}
            className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12"
          >
            {/* Inputs Column */}
            <div className="space-y-8">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-slate-300">
                    Leads que recibes al mes
                  </label>
                  <div className="flex items-center gap-1">
                    <Input
                      type="number"
                      value={monthlyLeads}
                      onChange={(e) =>
                        setMonthlyLeads(Number(e.target.value) || 0)
                      }
                      className="w-20 h-8 text-right text-sm bg-[#111118] border-emerald-500/20 focus:border-emerald-500/40 text-emerald-400"
                    />
                    <span className="text-slate-500 text-sm">leads</span>
                  </div>
                </div>
                <Slider
                  value={[monthlyLeads]}
                  onValueChange={(v) => setMonthlyLeads(v[0])}
                  min={10}
                  max={500}
                  step={5}
                  className="[&_[data-slot=slider-track]]:bg-[#1e1e2e] [&_[data-slot=slider-range]]:bg-emerald-500 [&_[data-slot=slider-thumb]]:border-emerald-500 [&_[data-slot=slider-thumb]]:bg-[#0a0a0f]"
                />
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-slate-300">
                    Tasa de conversión actual
                  </label>
                  <div className="flex items-center gap-1">
                    <Input
                      type="number"
                      value={conversionRate}
                      onChange={(e) =>
                        setConversionRate(
                          Math.min(100, Number(e.target.value) || 0)
                        )
                      }
                      className="w-20 h-8 text-right text-sm bg-[#111118] border-violet-500/20 focus:border-violet-500/40 text-violet-400"
                    />
                    <span className="text-slate-500 text-sm">%</span>
                  </div>
                </div>
                <Slider
                  value={[conversionRate]}
                  onValueChange={(v) => setConversionRate(v[0])}
                  min={1}
                  max={80}
                  step={1}
                  className="[&_[data-slot=slider-track]]:bg-[#1e1e2e] [&_[data-slot=slider-range]]:bg-violet-500 [&_[data-slot=slider-thumb]]:border-violet-500 [&_[data-slot=slider-thumb]]:bg-[#0a0a0f]"
                />
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-slate-300">
                    Ticket promedio por cliente
                  </label>
                  <div className="flex items-center gap-1">
                    <span className="text-emerald-400 text-sm">$</span>
                    <Input
                      type="number"
                      value={avgTicket}
                      onChange={(e) =>
                        setAvgTicket(Number(e.target.value) || 0)
                      }
                      className="w-28 h-8 text-right text-sm bg-[#111118] border-emerald-500/20 focus:border-emerald-500/40 text-emerald-400"
                    />
                    <span className="text-slate-500 text-sm">USD</span>
                  </div>
                </div>
                <Slider
                  value={[avgTicket]}
                  onValueChange={(v) => setAvgTicket(v[0])}
                  min={50}
                  max={10000}
                  step={50}
                  className="[&_[data-slot=slider-track]]:bg-[#1e1e2e] [&_[data-slot=slider-range]]:bg-emerald-500 [&_[data-slot=slider-thumb]]:border-emerald-500 [&_[data-slot=slider-thumb]]:bg-[#0a0a0f]"
                />
              </div>

              {/* Info note */}
              <div className="p-4 rounded-xl border border-violet-500/10 bg-violet-500/5">
                <p className="text-sm text-slate-400 leading-relaxed">
                  <span className="text-violet-400 font-semibold">
                    Cómo calculamos:
                  </span>{" "}
                  La automatización con IA aumenta tu tasa de conversión hasta
                  un 50% al responder instantáneamente. Además, el tiempo
                  recuperado te permite atender un 30% más de leads sin
                  contratar personal adicional.
                </p>
              </div>
            </div>

            {/* Results Column */}
            <div className="space-y-6">
              {/* Potential Earnings - Big Number */}
              <div className="relative p-6 sm:p-8 rounded-2xl border border-emerald-500/20 bg-[#111118] glow-emerald overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-[60px]" />
                <div className="relative">
                  <div className="flex items-center gap-2 text-emerald-400 text-sm font-medium mb-2">
                    <Sparkles className="w-4 h-4" />
                    TU POTENCIAL DE GANANCIA ADICIONAL
                  </div>
                  <div className="text-4xl sm:text-5xl md:text-6xl font-bold text-emerald-400">
                    +<AnimatedCounter value={pCalc.additionalRevenue} />
                  </div>
                  <p className="text-slate-500 text-sm mt-2">
                    Ingresos adicionales al año con automatización
                  </p>
                </div>
              </div>

              {/* Revenue Comparison */}
              <div className="p-6 rounded-2xl border border-white/5 bg-[#111118]">
                <h4 className="text-sm font-medium text-slate-400 mb-4">
                  Comparativa de Ingresos Anuales
                </h4>

                <div className="mb-4">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-slate-400">Sin automatizar</span>
                    <span className="text-red-400 font-medium">
                      <AnimatedCounter value={pCalc.currentAnnualRevenue} />
                    </span>
                  </div>
                  <div className="h-3 bg-[#1e1e2e] rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{
                        width: `${Math.min(100, (pCalc.currentAnnualRevenue / maxPotBar) * 100)}%`,
                      }}
                      transition={{ duration: 1, ease: "easeOut" }}
                      className="h-full rounded-full bg-gradient-to-r from-red-500/80 to-amber-500/80"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-slate-400">Con automatización</span>
                    <span className="text-emerald-400 font-medium">
                      <AnimatedCounter value={pCalc.boostedAnnualRevenue} />
                    </span>
                  </div>
                  <div className="h-3 bg-[#1e1e2e] rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{
                        width: `${Math.min(100, (pCalc.boostedAnnualRevenue / maxPotBar) * 100)}%`,
                      }}
                      transition={{
                        duration: 1,
                        ease: "easeOut",
                        delay: 0.2,
                      }}
                      className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-emerald-400"
                    />
                  </div>
                </div>
              </div>

              {/* Breakdown Cards */}
              <div className="grid grid-cols-3 gap-3">
                <div className="p-4 rounded-xl border border-white/5 bg-[#111118] text-center">
                  <DollarSign className="w-5 h-5 text-slate-400 mx-auto mb-1" />
                  <div className="text-xs text-slate-500 mb-1">
                    Ingresos actuales
                  </div>
                  <div className="text-sm font-bold text-slate-200">
                    <AnimatedCounter value={pCalc.currentAnnualRevenue} />
                  </div>
                </div>
                <div className="p-4 rounded-xl border border-white/5 bg-[#111118] text-center">
                  <TrendingUp className="w-5 h-5 text-emerald-400 mx-auto mb-1" />
                  <div className="text-xs text-slate-500 mb-1">
                    Con automatización
                  </div>
                  <div className="text-sm font-bold text-emerald-400">
                    <AnimatedCounter value={pCalc.boostedAnnualRevenue} />
                  </div>
                </div>
                <div className="p-4 rounded-xl border border-white/5 bg-[#111118] text-center">
                  <Sparkles className="w-5 h-5 text-violet-400 mx-auto mb-1" />
                  <div className="text-xs text-slate-500 mb-1">
                    Multiplicador
                  </div>
                  <div className="text-sm font-bold text-violet-400">
                    <AnimatedCounter
                      value={pCalc.revenueMultiplier}
                      prefix=""
                      suffix="x"
                      duration={0.8}
                    />
                  </div>
                </div>
              </div>

              {/* Conversion detail */}
              <div className="p-4 rounded-xl border border-violet-500/10 bg-violet-500/5">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-400">
                    Conversión actual → Con IA
                  </span>
                  <span className="text-violet-400 font-semibold">
                    {conversionRate}% → {pCalc.autoConversionRate.toFixed(0)}%
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm mt-1">
                  <span className="text-slate-400">
                    Clientes/mes actuales → Con IA
                  </span>
                  <span className="text-emerald-400 font-semibold">
                    {pCalc.currentConversions} → {pCalc.boostedConversions}
                  </span>
                </div>
              </div>

              {/* CTA */}
              <a href="#contacto">
                <Button
                  size="lg"
                  className="w-full btn-gradient-emerald pulse-glow text-black font-bold text-base py-6 h-auto hover:opacity-90 transition-opacity cursor-pointer"
                >
                  Quiero Multiplicar Mis Ingresos
                  <ArrowRight className="w-5 h-5 ml-1" />
                </Button>
              </a>
            </div>
          </motion.div>
        )}
      </div>
    </section>
  );
}
