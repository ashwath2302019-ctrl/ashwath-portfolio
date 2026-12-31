"use client";

import React, { useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Navbar from "@/components/layout/Navbar";
import HeroSection from "@/components/sections/HeroSection";
import StorySection from "@/components/sections/StorySection";
import ExperienceSection from "@/components/sections/ExperienceSection";
import ProjectsSection from "@/components/sections/ProjectsSection";
import SkillsSection from "@/components/sections/SkillsSection";
import CreatorSection from "@/components/sections/CreatorSection";
import EducationSection from "@/components/sections/EducationSection";
import ContactSection from "@/components/sections/ContactSection";

gsap.registerPlugin(ScrollTrigger);

export default function Home() {
  const [introPhase, setIntroPhase] = useState(0);
  const introProgressRef = useRef(0);
  const scrollProgressRef = useRef(0);

  // 4-second opening sequence, once per session, skippable immediately on scroll
  useEffect(() => {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let alreadyPlayed = false;
    try {
      alreadyPlayed = sessionStorage.getItem("ask_tsushima_intro") === "1";
    } catch {
      // ignore
    }

    if (reducedMotion || alreadyPlayed) {
      introProgressRef.current = 1;
      setIntroPhase(4);
      return;
    }

    let skipped = false;
    const finishAll = () => {
      if (skipped) return;
      skipped = true;
      introProgressRef.current = 1;
      setIntroPhase(4);
      try {
        sessionStorage.setItem("ask_tsushima_intro", "1");
      } catch {
        // ignore
      }
    };

    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      if (skipped) return;
      const elapsed = (now - start) / 1000;
      introProgressRef.current = Math.min(1, elapsed / 4.0);
      if (elapsed >= 4.0) {
        finishAll();
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    // 0-0.8s: env + grass; 0.8-1.8s: gust; 1.8-2.8s: ASHWATH; 2.8-3.6s: portrait; 3.6-4s: UI
    const t1 = setTimeout(() => !skipped && setIntroPhase(1), 60);
    const t2 = setTimeout(() => !skipped && setIntroPhase(2), 1800);
    const t3 = setTimeout(() => !skipped && setIntroPhase(3), 2800);
    const t4 = setTimeout(() => finishAll(), 3600);

    window.addEventListener("wheel", finishAll, { once: true, passive: true });
    window.addEventListener("touchstart", finishAll, { once: true, passive: true });
    window.addEventListener("keydown", finishAll, { once: true });

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
      window.removeEventListener("wheel", finishAll);
      window.removeEventListener("touchstart", finishAll);
      window.removeEventListener("keydown", finishAll);
    };
  }, []);

  // Lenis + GSAP ScrollTrigger synchronization
  useEffect(() => {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let lenis: Lenis | null = null;
    let rafCallback: ((time: number) => void) | null = null;

    if (!reducedMotion) {
      lenis = new Lenis({
        duration: 1.15,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });

      lenis.on("scroll", ScrollTrigger.update);

      rafCallback = (time: number) => {
        lenis?.raf(time * 1000);
      };
      gsap.ticker.add(rafCallback);
      gsap.ticker.lagSmoothing(0);
    }

    const updateProgress = () => {
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;
      if (maxScroll > 0) {
        scrollProgressRef.current = Math.min(
          1,
          Math.max(0, window.scrollY / maxScroll)
        );
      }
    };

    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);

    return () => {
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
      if (rafCallback) gsap.ticker.remove(rafCallback);
      lenis?.destroy();
    };
  }, []);

  return (
    <>
      <div
        className={`transition-opacity duration-700 ${
          introPhase >= 4 ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        <Navbar />
      </div>
      <main className="relative z-10">
        <HeroSection
          introPhase={introPhase}
          introProgressRef={introProgressRef}
          scrollProgressRef={scrollProgressRef}
        />
        <StorySection />
        <ExperienceSection />
        <ProjectsSection />
        <SkillsSection />
        <CreatorSection />
        <EducationSection />
      </main>
      <ContactSection />
    </>
  );
}
