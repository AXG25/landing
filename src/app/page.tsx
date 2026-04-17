"use client";

import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import PainPointsSection from "@/components/PainPointsSection";
import CalculatorSection from "@/components/CalculatorSection";
import SolutionsSection from "@/components/SolutionsSection";
import SocialProofSection from "@/components/SocialProofSection";
import PricingSection from "@/components/PricingSection";
import AboutSection from "@/components/AboutSection";
import FinalCTA from "@/components/FinalCTA";
import ContactSection from "@/components/ContactSection";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-[#0a0a0f]">
      <Navbar />
      <main className="flex-1">
        <HeroSection />
        <PainPointsSection />
        <CalculatorSection />
        <SolutionsSection />
        <SocialProofSection />
        <PricingSection />
        <AboutSection />
        <FinalCTA />
        <ContactSection />
      </main>
      <Footer />
    </div>
  );
}
