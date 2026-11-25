"use client";

import {
  DataModelSection,
  GovernanceSection,
  HeroSection,
  ProblemSection,
  StackSection,
} from "@/components/about/AboutSections";
import ArchitectureSection from "@/components/about/ArchitectureSection";
import FlowSection from "@/components/about/FlowSection";
import styles from "@/components/about/About.module.css";
import { OVERVIEW_TAB_ID } from "@/lib/const/appConfig";

/**
 * About tab: a full-width scrolling story (hero, problem, architecture, flow, why MongoDB,
 * data model, governance, stack). The "Why MongoDB" explorer (FeatureExplorer) is built but left out for now.
 * All copy lives in lib/const/aboutContent.js.
 * `onNavigate` switches the app tab by id.
 */
export default function AboutTab({ onNavigate }) {
  const handleSeeArchitecture = () =>
    document.getElementById("about-architecture")?.scrollIntoView({ behavior: "smooth", block: "start" });
  const handleBackToDemo = () => onNavigate(OVERVIEW_TAB_ID);
  const handleStart = () => onNavigate("ingestion");

  return (
    <div className={styles.about}>
      <HeroSection onBackToDemo={handleBackToDemo} onSeeArchitecture={handleSeeArchitecture} />
      <ProblemSection />
      <ArchitectureSection />
      <FlowSection />
      <DataModelSection />
      <GovernanceSection />
      <StackSection onStart={handleStart} />
    </div>
  );
}
