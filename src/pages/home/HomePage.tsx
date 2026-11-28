import { useRef } from "react";
import { useScrollReveals } from "../../hooks/useScrollReveals";
import { usePointerLight } from "../../hooks/usePointerLight";
import { useLoading } from "../../lib/pageLoader";
import "./HomeMotion.css";
import { ContactSection } from "./sections/ContactSection";
import { BuildProcessSection } from "./sections/BuildProcessSection";
import { ServicesSection } from "./sections/ServicesSection";
import { PortfolioSection } from "./sections/PortfolioSection";
import { HeroSection } from "./sections/HeroSection";

import { BrandIntroductionSection } from "./sections/BrandIntroductionSection";
import { PurposeSection } from "./sections/PurposeSection";
import { BrandOriginSection } from "./sections/BrandOriginSection";
import { useHomeMotion } from "../../hooks/useHomeMotion";

export function HomePage() {
  const { motionEnabled, toggleMotion } = useHomeMotion();
  const pageRef = useRef<HTMLDivElement>(null);
  const loading = useLoading();
  useScrollReveals(pageRef, motionEnabled && !loading, motionEnabled); // Entrances start once the loading screen lifts.

  usePointerLight(pageRef);
  return (
    <div ref={pageRef} data-space-home data-motion={motionEnabled ? "playing" : "paused"}>
      <HeroSection motionEnabled={motionEnabled} />
      <BrandIntroductionSection motionEnabled={motionEnabled} />
      <PurposeSection motionEnabled={motionEnabled} onToggleMotion={toggleMotion} />

      <BuildProcessSection />
      <ServicesSection />

      <PortfolioSection />

      <ContactSection />
      <BrandOriginSection />
    </div>
  );
}
