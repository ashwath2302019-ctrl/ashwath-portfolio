"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PORTFOLIO_DATA } from "@/data/portfolio";

gsap.registerPlugin(ScrollTrigger);

const YouTube3DScene = dynamic(
  () => import("@/components/creator/YouTube3DScene"),
  { ssr: false }
);

export default function CreatorSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const scrollRef = useRef(0);
  const velocityRef = useRef(0);

  const [progress, setProgress] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [shouldRender3D, setShouldRender3D] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onMq = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onMq);

    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShouldRender3D(true);
          obs.disconnect();
        }
      },
      { rootMargin: "450px 0px" }
    );
    if (sectionRef.current) obs.observe(sectionRef.current);

    return () => {
      window.removeEventListener("resize", check);
      mq.removeEventListener("change", onMq);
      obs.disconnect();
    };
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const mm = gsap.matchMedia();
    mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
      ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: "+=3400",
        pin: true,
        scrub: 0.6,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          scrollRef.current = self.progress;
          velocityRef.current = self.getVelocity() * 0.001;
          setProgress(self.progress);
        },
      });
    });

    mm.add("(max-width: 767px) and (prefers-reduced-motion: no-preference)", () => {
      ScrollTrigger.create({
        trigger: section,
        start: "top 85%",
        end: "bottom 20%",
        scrub: true,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          scrollRef.current = self.progress;
          velocityRef.current = self.getVelocity() * 0.001;
          setProgress(self.progress);
        },
      });
    });

    return () => mm.revert();
  }, []);

  const p = isMobile || reducedMotion ? 0.55 : progress;

  // 0-20%: Thin red light beam & "Beyond the code." reveal
  const beamProgress = Math.min(1, p / 0.16);
  const titleVisible = isMobile || reducedMotion || (p >= 0.06 && p < 0.42);

  // 40-65%: "44,000+" milestone counter behind logo
  const milestoneOpacity =
    isMobile || reducedMotion
      ? 1
      : p < 0.38
      ? 0
      : p < 0.48
      ? (p - 0.38) / 0.1
      : p < 0.65
      ? 1
      : Math.max(0, 1 - (p - 0.65) / 0.06);

  const countFactor = reducedMotion
    ? 1
    : isMobile
    ? Math.min(1, Math.max(0, progress / 0.55))
    : Math.min(1, Math.max(0, (p - 0.38) / 0.18));
  const animatedSubs = Math.round(
    PORTFOLIO_DATA.creator.subscribers * countFactor
  ).toLocaleString("en-US");

  // 65-85%: Storytelling on right
  const storyOpacity =
    isMobile || reducedMotion
      ? 1
      : p < 0.64
      ? 0
      : p < 0.72
      ? (p - 0.64) / 0.08
      : p < 0.86
      ? 1
      : Math.max(0, 1 - (p - 0.86) / 0.06);

  // 85-100%: Expanding triangular play mask transition
  const exitMaskScale =
    !isMobile && !reducedMotion && p > 0.88
      ? Math.min(1, (p - 0.88) / 0.12)
      : 0;

  return (
    <section
      id="creator"
      ref={sectionRef}
      className="relative min-h-screen w-full overflow-hidden border-t border-red-950/40 bg-[radial-gradient(ellipse_at_center,rgba(105,12,20,0.28)_0%,rgba(12,4,6,0.96)_60%,#08090B_100%)]"
    >
      {/* 0-20%: Thin red light travelling across screen */}
      {!isMobile && !reducedMotion && p < 0.24 && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-0 right-0 top-1/2 z-20 h-px origin-left bg-gradient-to-r from-transparent via-red-500 to-transparent"
          style={{
            transform: `scaleX(${beamProgress})`,
            opacity: Math.max(0, 1 - (p - 0.15) / 0.09),
          }}
        />
      )}

      {/* Subtle animated film-strip outlines in background (65-85%) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-10 top-16 bottom-16 z-0 hidden justify-between opacity-20 md:flex"
        style={{ opacity: storyOpacity * 0.2 }}
      >
        <div className="h-full w-48 rounded-lg border border-red-500/30" />
        <div className="h-full w-48 rounded-lg border border-white/15" />
      </div>

      {/* Top Label & "Beyond the code." (0-40%) */}
      <div
        className={`pointer-events-none relative z-30 mx-auto max-w-[1400px] px-6 pt-16 transition-all duration-700 md:absolute md:inset-x-0 md:top-0 md:px-12 md:pt-24 ${
          titleVisible
            ? "translate-y-0 opacity-100"
            : "-translate-y-4 opacity-0"
        }`}
      >
        <div className="mb-3 font-mono text-[11px] uppercase tracking-[0.25em] text-red-400">
          [ 06 / CREATIVE STORYTELLING ]
        </div>
        <h2 className="font-display text-4xl font-semibold tracking-[-0.03em] text-[#F5F5F2] md:text-6xl">
          {PORTFOLIO_DATA.creator.heading}
        </h2>
      </div>

      {/* 40-65%: Enormous "44,000+" Milestone Typography behind 3D Logo */}
      <div
        className="pointer-events-none relative z-10 flex flex-col items-center justify-center px-6 py-4 text-center md:absolute md:inset-0"
        style={{
          opacity: milestoneOpacity,
          transform: `scale(${0.94 + milestoneOpacity * 0.06})`,
        }}
      >
        <div className="font-cabinet text-[clamp(4rem,15vw,13.5rem)] font-extrabold leading-[0.88] tracking-[-0.045em] text-[#F5F5F2]">
          {animatedSubs}+
        </div>
        <div className="mt-4 font-mono text-xs uppercase tracking-[0.38em] text-red-400 md:text-sm">
          YOUTUBE SUBSCRIBERS
        </div>
      </div>

      {/* 3D YouTube Logo + Procedural Audio Waveform Canvas */}
      <div className="relative z-20 h-[340px] w-full md:h-screen">
        {shouldRender3D && (
          <YouTube3DScene
            scrollRef={scrollRef}
            velocityRef={velocityRef}
            reducedMotion={reducedMotion}
          />
        )}
      </div>

      {/* 65-85%: Creative Storytelling Statement on Right */}
      <div
        className="pointer-events-none relative z-30 mx-auto max-w-[1400px] px-6 pb-16 md:absolute md:inset-0 md:flex md:items-center md:justify-end md:px-16 md:pb-0"
        style={{
          opacity: storyOpacity,
          transform: `translateY(${(1 - storyOpacity) * 20}px)`,
        }}
      >
        <div className="max-w-lg text-left">
          <p className="font-display text-2xl font-medium leading-snug tracking-tight text-[#F5F5F2] md:text-4xl">
            “{PORTFOLIO_DATA.creator.statement}”
          </p>
          <p className="mt-5 font-sans text-sm leading-relaxed text-[#C8CBD2]/85 md:text-base">
            {PORTFOLIO_DATA.creator.detail}
          </p>
        </div>
      </div>

      {/* 85-100%: Expanding Triangular Play Mask Transition */}
      {exitMaskScale > 0.01 && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-40 bg-[#08090B]"
          style={{
            clipPath: `polygon(${50 - exitMaskScale * 70}% ${
              50 - exitMaskScale * 70
            }%, ${50 - exitMaskScale * 70}% ${50 + exitMaskScale * 70}%, ${
              50 + exitMaskScale * 90
            }% 50%)`,
          }}
        />
      )}

      {/* CC-BY-4.0 Attribution */}
      <div className="pointer-events-auto relative z-30 px-6 pb-4 text-center font-mono text-[10px] text-[#929298]/60 md:absolute md:bottom-4 md:right-8 md:pb-0 md:text-right">
        3D YouTube Logo:{" "}
        <a
          href="https://sketchfab.com/3d-models/youtube-logo-free-23a9d7700b0d4205a17cb32b19d57162"
          target="_blank"
          rel="noopener noreferrer"
          className="underline decoration-white/20 hover:text-[#F5F5F2]"
        >
          Bilal Creation Production
        </a>{" "}
        (CC-BY-4.0)
      </div>
    </section>
  );
}
