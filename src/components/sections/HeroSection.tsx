"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { ArrowDownRight, ArrowUpRight, MapPin } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PORTFOLIO_DATA } from "@/data/portfolio";
import MagneticButton from "@/components/ui/MagneticButton";
import MultiAnglePortrait from "@/components/hero/MultiAnglePortrait";

gsap.registerPlugin(ScrollTrigger);

const TsushimaHeroScene = dynamic(
  () => import("@/components/hero/TsushimaHeroScene"),
  { ssr: false }
);

interface HeroSectionProps {
  introPhase: number;
  introProgressRef: React.MutableRefObject<number>;
  scrollProgressRef: React.MutableRefObject<number>;
}

export default function HeroSection({
  introPhase,
  introProgressRef,
  scrollProgressRef,
}: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const bgTitleRef = useRef<HTMLDivElement>(null);
  const portraitWrapRef = useRef<HTMLDivElement>(null);
  const spotlightRef = useRef<HTMLDivElement>(null);
  const bottomLeftRef = useRef<HTMLDivElement>(null);
  const bottomRightRef = useRef<HTMLDivElement>(null);
  const impulseRef = useRef({ x: 1, y: 0, strength: 0 });

  const [roleIndex, setRoleIndex] = useState(0);
  const [inView, setInView] = useState(true);

  const handlePortraitParallax = useCallback(
    (curX: number, curY: number, hoverBoost: number) => {
      if (spotlightRef.current) {
        const sx = curX * 36;
        const sy = curY * 22;
        spotlightRef.current.style.transform = `translate3d(${sx}px, ${sy}px, 0)`;
        spotlightRef.current.style.opacity = `${0.55 + hoverBoost * 0.35}`;
      }
      if (bgTitleRef.current) {
        const px = -curX * 16;
        const py = -curY * 9;
        bgTitleRef.current.style.transform = `translate3d(${px}px, ${py}px, 0)`;
      }
    },
    []
  );

  useEffect(() => {
    const id = setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % PORTFOLIO_DATA.identity.roles.length);
    }, 2800);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        setInView(entries[0]?.isIntersecting ?? true);
      },
      { rootMargin: "100px 0px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // Reversible GSAP ScrollTrigger
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: "bottom top",
        scrub: true,
        onUpdate: (self) => {
          const p = self.progress;

          if (bgTitleRef.current) {
            bgTitleRef.current.style.opacity = `${Math.max(0, 1 - p * 1.35)}`;
          }

          if (portraitWrapRef.current) {
            portraitWrapRef.current.style.opacity = `${Math.max(0, 1 - p * 1.45)}`;
            portraitWrapRef.current.style.transform = `translate3d(0, ${p * 24}px, 0) scale(${1 - p * 0.06})`;
          }

          const uiOp = `${Math.max(0, 1 - p * 2.0)}`;
          const uiY = `translate3d(0, ${-p * 32}px, 0)`;
          if (bottomLeftRef.current) {
            bottomLeftRef.current.style.opacity = uiOp;
            bottomLeftRef.current.style.transform = uiY;
          }
          if (bottomRightRef.current) {
            bottomRightRef.current.style.opacity = uiOp;
            bottomRightRef.current.style.transform = uiY;
          }
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handleHeroClick = (e: React.MouseEvent<HTMLElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest("a, button")) return;
    impulseRef.current = { x: 1, y: 0, strength: 1.65 };
  };

  const scrollToWork = (e: React.MouseEvent<HTMLElement>) => {
    e.preventDefault();
    document.getElementById("work")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      id="hero"
      ref={sectionRef}
      onClick={handleHeroClick}
      className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-x-clip overflow-y-hidden bg-[#08090B] px-5 pb-7 pt-20 sm:px-10 md:px-14 md:pb-10 md:pt-24"
    >
      {/* Background (z-0): Charcoal dusk studio lighting + upper-left light + slow mist haze */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_18%_12%,rgba(203,213,225,0.13)_0%,rgba(22,24,30,0.48)_40%,#08090B_78%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-64 bg-gradient-to-t from-[#13151B]/85 via-[#0B0D11]/40 to-transparent"
      />

      {/* Environmental Layer (z-15): Crimson Maple Leaves & Feathered Silver Grass behind Portrait/Text */}
      <TsushimaHeroScene
        scrollRef={scrollProgressRef}
        impulseRef={impulseRef}
        introProgressRef={introProgressRef}
        inView={inView}
      />

      {/* Top technical label */}
      <div
        className={`relative z-30 mx-auto flex w-full max-w-[1400px] items-center justify-between transition-opacity duration-700 ${
          introPhase >= 4 ? "opacity-100" : "opacity-0"
        }`}
      >
        <div className="inline-flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.22em] text-[#C8CBD2]/85">
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#FF7548]" />
          <span>[ 01 / INTRODUCTION ]</span>
        </div>
        <div className="hidden items-center gap-2 font-mono text-[11px] tracking-wider text-[#929298] sm:inline-flex">
          <MapPin className="h-3 w-3 text-[#FF7548]" />
          <span>{PORTFOLIO_DATA.identity.location}</span>
        </div>
      </div>

      {/* Center Stage: ASHWATH (z-10) -> Leaves/Grass (z-15) -> Silhouette Spotlight (z-18) -> Portrait (z-20) */}
      <div className="relative my-auto flex w-full flex-1 items-center justify-center">
        {/* Background Oversized ASHWATH Typography */}
        <div
          ref={bgTitleRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center select-none will-change-transform"
        >
          <span
            className="block whitespace-nowrap px-4 font-display text-[clamp(3.1rem,13.5vw,13.5rem)] font-bold leading-[0.88] tracking-[-0.04em] text-transparent bg-clip-text bg-gradient-to-b from-[#F5F5F2] via-[#D4D7DF] to-[#7A7E89]/55 transition-[clip-path,opacity] duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{
              clipPath:
                introPhase >= 2 ? "inset(0 0% 0 0)" : "inset(0 100% 0 0)",
              opacity: introPhase >= 2 ? 1 : 0,
            }}
          >
            ASHWATH
          </span>
        </div>

        {/* Soft Neutral Studio Spotlight Behind Portrait Silhouette */}
        <div
          ref={spotlightRef}
          aria-hidden="true"
          className="pointer-events-none absolute z-[18] h-[340px] w-[340px] rounded-full bg-[radial-gradient(circle,rgba(226,232,240,0.16)_0%,rgba(148,163,184,0.05)_48%,transparent_72%)] blur-2xl sm:h-[420px] sm:w-[420px]"
        />

        {/* Centered Sharp Multi-Angle Portrait (100% opaque interior, normal blending, bottom-only fade) */}
        <div
          ref={portraitWrapRef}
          className={`pointer-events-auto relative z-20 flex h-[42svh] min-h-[250px] max-h-[650px] w-[250px] touch-pan-y items-end justify-center mix-blend-normal transition-all duration-1000 ease-out sm:h-[52svh] sm:w-[370px] md:pointer-events-none md:h-[58vh] md:w-[465px] ${
            introPhase >= 3
              ? "translate-y-0 opacity-100"
              : "translate-y-4 opacity-0"
          }`}
          style={{
            WebkitMaskImage:
              "linear-gradient(to bottom, black 88%, transparent 100%)",
            maskImage:
              "linear-gradient(to bottom, black 88%, transparent 100%)",
          }}
        >
          <MultiAnglePortrait
            onParallaxUpdate={handlePortraitParallax}
            inView={inView}
          />
        </div>
      </div>

      {/* Bottom Editorial Bar */}
      <div className="relative z-30 mx-auto flex w-full max-w-[1400px] flex-col items-start justify-between gap-5 md:flex-row md:items-end">
        <div
          ref={bottomLeftRef}
          className={`max-w-md transition-all duration-700 ease-out ${
            introPhase >= 4
              ? "translate-y-0 opacity-100"
              : "translate-y-4 opacity-0"
          }`}
        >
          <div className="h-8 overflow-hidden">
            <div
              className="transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{ transform: `translateY(-${roleIndex * 25}%)` }}
            >
              {PORTFOLIO_DATA.identity.roles.map((role) => (
                <p
                  key={role}
                  className="flex h-8 items-center font-display text-lg font-medium leading-normal tracking-tight text-[#FF7548] md:text-xl"
                >
                  {role}
                </p>
              ))}
            </div>
          </div>

          <p className="mt-2 pb-1 text-sm leading-relaxed text-[#C8CBD2]/95 md:text-base">
            {PORTFOLIO_DATA.identity.statement}
          </p>
        </div>

        <div
          ref={bottomRightRef}
          className={`flex flex-wrap items-center gap-3 transition-all delay-100 duration-700 ease-out ${
            introPhase >= 4
              ? "translate-y-0 opacity-100"
              : "translate-y-4 opacity-0"
          }`}
        >
          <MagneticButton
            href="#work"
            onClick={scrollToWork}
            className="group inline-flex items-center gap-2 rounded-full border border-white/20 bg-[#08090B]/70 px-6 py-3 text-sm font-medium text-[#F5F5F2] backdrop-blur-md transition-all duration-300 hover:border-[#FF7548]/70 hover:bg-[#FF7548] hover:text-[#08090B]"
          >
            <span>Explore Work</span>
            <ArrowDownRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
          </MagneticButton>

          <MagneticButton
            href={PORTFOLIO_DATA.identity.resumePath}
            download="Ashwath_SK_Resume.pdf"
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#08090B]/70 px-6 py-3 text-sm font-medium text-[#F5F5F2] backdrop-blur-md transition-colors duration-300 hover:border-[#FF7548]/60 hover:bg-white/[0.08]"
          >
            <span>Download Resume</span>
            <ArrowUpRight className="h-4 w-4 text-[#FF7548]" />
          </MagneticButton>
        </div>
      </div>

      {/* Discreet Asset Credits */}
      <div className="pointer-events-auto absolute bottom-2 right-6 z-30 hidden font-mono text-[9px] text-[#929298]/50 sm:right-10 md:right-14 md:block">
        3D Maple Leaf:{" "}
        <a
          href="https://sketchfab.com/3d-models/maple-leaf-scan-0d2d197c89fb4135915cee9c9b1d91a1"
          target="_blank"
          rel="noopener noreferrer"
          className="underline decoration-white/20 hover:text-[#F5F5F2]"
        >
          Seth Hamer
        </a>{" "}
        (CC-BY-4.0)
      </div>
    </section>
  );
}
