"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const ProcessorCanvas = dynamic(
  () => import("@/components/skills/ProcessorCanvas"),
  { ssr: false }
);

interface SkillGroup {
  id: string;
  title: string;
  items: string[];
  side: "left" | "right";
  index: number;
}

const SKILL_GROUPS: SkillGroup[] = [
  {
    id: "programming",
    title: "PROGRAMMING",
    items: ["Java", "Python", "JavaScript", "TypeScript", "C"],
    side: "left",
    index: 0,
  },
  {
    id: "frontend",
    title: "FRONTEND",
    items: ["React.js", "HTML", "CSS"],
    side: "left",
    index: 1,
  },
  {
    id: "testing",
    title: "TESTING & AUTOMATION",
    items: ["Playwright", "API Testing", "Automation Testing", "Debugging"],
    side: "left",
    index: 2,
  },
  {
    id: "database",
    title: "DATABASE",
    items: ["PostgreSQL"],
    side: "right",
    index: 3,
  },
  {
    id: "embedded",
    title: "EMBEDDED SYSTEMS",
    items: ["ESP32", "MQTT", "IoT", "Digital Twin"],
    side: "right",
    index: 4,
  },
  {
    id: "tools",
    title: "DEVELOPER TOOLS",
    items: ["Git", "GitHub"],
    side: "right",
    index: 5,
  },
];

const ANNOTATIONS = [
  { label: "IHS / CPU DIE", x: "56%", y: "24%" },
  { label: "UPPER RETENTION", x: "35%", y: "36%" },
  { label: "LOCKING LEVER", x: "62%", y: "54%" },
  { label: "LGA SOCKET BASE", x: "37%", y: "66%" },
];

export default function SkillsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const scrollRef = useRef(0);

  const [progress, setProgress] = useState(0);
  const [hoveredIdx, setHoveredIdx] = useState<number>(-1);
  const [isMobile, setIsMobile] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [shouldRender3D, setShouldRender3D] = useState(false);
  const [isInView, setIsInView] = useState(true);
  const [webglSupported, setWebglSupported] = useState(true);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);

    try {
      const c = document.createElement("canvas");
      const ok = !!(c.getContext("webgl2") || c.getContext("webgl"));
      setWebglSupported(ok);
    } catch {
      setWebglSupported(false);
    }

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onMq = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onMq);

    // Lazy-mount 3D canvas & pause offscreen rendering
    const obs = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        setIsInView(entry.isIntersecting);
        if (entry.isIntersecting) {
          setShouldRender3D(true);
        }
      },
      { rootMargin: "350px 0px" }
    );
    if (sectionRef.current) obs.observe(sectionRef.current);

    return () => {
      window.removeEventListener("resize", check);
      mq.removeEventListener("change", onMq);
      obs.disconnect();
    };
  }, []);

  // Pinned ScrollTrigger sequence on desktop
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const mm = gsap.matchMedia();

    mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
      ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: "+=1400",
        pin: true,
        scrub: 0.35,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          scrollRef.current = self.progress;
          setProgress(self.progress);
        },
      });
    });

    mm.add("(max-width: 767px) and (prefers-reduced-motion: no-preference)", () => {
      ScrollTrigger.create({
        trigger: section,
        start: "top 92%",
        end: "bottom 20%",
        scrub: 0.25,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          scrollRef.current = self.progress;
          setProgress(self.progress);
        },
      });
    });

    return () => mm.revert();
  }, []);

  const hoveredSide =
    hoveredIdx < 0 ? 0 : hoveredIdx < 3 ? -1 : 1;

  // Phase visibility helpers (desktop scroll-driven; mobile follows mobile ScrollTrigger)
  const effectiveP = reducedMotion ? 0.72 : progress;
  const annotationsOpacity =
    !isMobile && !reducedMotion && effectiveP > 0.18 && effectiveP < 0.44
      ? Math.min(1, (effectiveP - 0.18) / 0.06) *
        Math.min(1, (0.44 - effectiveP) / 0.06)
      : 0;

  const skillsProgress =
    isMobile || reducedMotion
      ? 1
      : effectiveP < 0.56
      ? 0
      : effectiveP < 0.66
      ? (effectiveP - 0.56) / 0.1
      : effectiveP <= 0.85
      ? 1
      : Math.max(0, 1 - (effectiveP - 0.85) / 0.1);

  const phaseLabel =
    effectiveP < 0.2
      ? "01 / THE ARRIVAL"
      : effectiveP < 0.4
      ? "02 / EXPLODED ARCHITECTURE"
      : effectiveP < 0.6
      ? "03 / PRECISION ASSEMBLY"
      : effectiveP <= 0.85
      ? "04 / TECHNICAL ECOSYSTEM"
      : "05 / TRANSITION";

  const leftGroups = SKILL_GROUPS.filter((g) => g.side === "left");
  const rightGroups = SKILL_GROUPS.filter((g) => g.side === "right");

  return (
    <section
      id="skills"
      ref={sectionRef}
      className="relative z-10 min-h-screen w-full overflow-hidden border-t border-white/[0.06] bg-[#08090B]"
    >
      {/* Top Editorial Header */}
      <div className="pointer-events-none relative z-30 mx-auto flex max-w-[1400px] items-start justify-between px-6 pt-16 md:absolute md:inset-x-0 md:top-0 md:px-12 md:pt-24">
        <div>
          <div className="mb-2 font-mono text-[11px] uppercase tracking-[0.24em] text-[#FF7548]">
            [ {phaseLabel} ]
          </div>
          <h2 className="font-display text-3xl font-semibold tracking-[-0.03em] text-[#F5F5F2] md:text-5xl">
            Technical{" "}
            <span className="font-serif italic font-normal text-[#FF7548]">
              Toolkit.
            </span>
          </h2>
          <p className="mt-2 max-w-md font-sans text-sm text-[#929298] md:hidden">
            Software engineering, embedded IoT systems, and automated testing.
          </p>
        </div>
      </div>

      {/* Desktop Pinned 3D Stage + Circuit Ecosystem */}
      <div className="relative aspect-[4/3] max-h-[280px] w-full sm:aspect-[16/10] sm:max-h-[340px] md:aspect-auto md:max-h-none md:h-screen">
        {/* 3D Processor Canvas */}
        <div className="absolute inset-0 z-10">
          {shouldRender3D && webglSupported ? (
            <ProcessorCanvas
              scrollRef={scrollRef}
              hoveredSide={hoveredSide}
              hoveredIndex={hoveredIdx}
              reducedMotion={reducedMotion}
              isVisible={isInView}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <div className="rounded-2xl border border-white/10 bg-white/[0.02] px-6 py-4 font-mono text-xs uppercase tracking-widest text-[#929298]">
                ASK // CPU Architecture
              </div>
            </div>
          )}
        </div>

        {/* Exploded View Engineering Annotations (20-40%) */}
        {annotationsOpacity > 0.02 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 hidden md:block"
            style={{ opacity: annotationsOpacity }}
          >
            {ANNOTATIONS.map((ann) => (
              <div
                key={ann.label}
                style={{ left: ann.x, top: ann.y }}
                className="absolute flex items-center gap-2.5"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#FF7548]" />
                <span className="h-px w-10 bg-white/30" />
                <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#C8CBD2]">
                  {ann.label}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Illuminated SVG Circuit Pathways (Desktop 60-85%) */}
        <svg
          viewBox="0 0 1400 800"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 hidden h-full w-full md:block"
          style={{
            opacity: skillsProgress,
            transition: "opacity 0.25s ease-out",
          }}
        >
          {/* Left 3 Pathways (from center 700,400 to left column) */}
          {[
            { d: "M 610 385 L 490 385 L 420 265 L 330 265", idx: 0 },
            { d: "M 605 405 L 330 405", idx: 1 },
            { d: "M 610 425 L 490 425 L 420 545 L 330 545", idx: 2 },
            // Right 3 Pathways
            { d: "M 790 385 L 910 385 L 980 265 L 1070 265", idx: 3 },
            { d: "M 795 405 L 1070 405", idx: 4 },
            { d: "M 790 425 L 910 425 L 980 545 L 1070 545", idx: 5 },
          ].map((path) => {
            const active = hoveredIdx === path.idx;
            return (
              <g key={path.idx}>
                <path
                  d={path.d}
                  fill="none"
                  stroke={active ? "#FF7548" : "rgba(245,245,242,0.18)"}
                  strokeWidth={active ? 2 : 1}
                  strokeDasharray="600"
                  strokeDashoffset={600 * (1 - skillsProgress)}
                  className="transition-colors duration-300"
                />
                {active && (
                  <circle r="4" fill="#FF7548">
                    <animateMotion
                      dur="1.1s"
                      repeatCount="indefinite"
                      path={path.d}
                      keyPoints="1;0"
                      keyTimes="0;1"
                    />
                  </circle>
                )}
              </g>
            );
          })}
        </svg>

        {/* Desktop Left & Right Editorial Skill Categories */}
        <div
          className="pointer-events-none absolute inset-0 z-30 mx-auto hidden max-w-[1400px] items-center justify-between px-12 md:flex"
          style={{
            opacity: skillsProgress,
            transform: `translateY(${(1 - skillsProgress) * 18}px)`,
            transition: "opacity 0.25s ease-out, transform 0.3s ease-out",
          }}
        >
          {/* Left Column (3 categories) */}
          <div className="pointer-events-auto flex w-[280px] flex-col gap-12">
            {leftGroups.map((group) => {
              const active = hoveredIdx === group.index;
              return (
                <div
                  key={group.id}
                  onMouseEnter={() => setHoveredIdx(group.index)}
                  onMouseLeave={() => setHoveredIdx(-1)}
                  className="group cursor-default text-left transition-all duration-300"
                >
                  <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-[#FF7548]">
                    <span
                      className={`h-1.5 w-1.5 rounded-full transition-transform duration-300 ${
                        active ? "scale-150 bg-[#FF7548]" : "bg-[#FF7548]/60"
                      }`}
                    />
                    <span>{group.title}</span>
                  </div>
                  <p
                    className={`mt-2 font-sans text-sm leading-relaxed transition-colors duration-300 md:text-base ${
                      active ? "font-medium text-[#F5F5F2]" : "text-[#929298]"
                    }`}
                  >
                    {group.items.join(" · ")}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Right Column (3 categories) */}
          <div className="pointer-events-auto flex w-[280px] flex-col gap-12">
            {rightGroups.map((group) => {
              const active = hoveredIdx === group.index;
              return (
                <div
                  key={group.id}
                  onMouseEnter={() => setHoveredIdx(group.index)}
                  onMouseLeave={() => setHoveredIdx(-1)}
                  className="group cursor-default text-right transition-all duration-300"
                >
                  <div className="flex items-center justify-end gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-[#FF7548]">
                    <span>{group.title}</span>
                    <span
                      className={`h-1.5 w-1.5 rounded-full transition-transform duration-300 ${
                        active ? "scale-150 bg-[#FF7548]" : "bg-[#FF7548]/60"
                      }`}
                    />
                  </div>
                  <p
                    className={`mt-2 font-sans text-sm leading-relaxed transition-colors duration-300 md:text-base ${
                      active ? "font-medium text-[#F5F5F2]" : "text-[#929298]"
                    }`}
                  >
                    {group.items.join(" · ")}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Mobile Clean Editorial Layout (all 6 skill categories visible in responsive 2-column grid) */}
      <div className="relative z-20 mx-auto grid max-w-[1400px] grid-cols-2 gap-x-5 gap-y-5 px-6 pb-12 pt-2 md:hidden">
        {SKILL_GROUPS.map((group) => {
          const active = hoveredIdx === group.index;
          return (
            <button
              key={group.id}
              type="button"
              onClick={() =>
                setHoveredIdx(active ? -1 : group.index)
              }
              className={`w-full border-b pb-5 text-left transition-colors last:border-b-0 ${
                active ? "border-[#FF7548]/60" : "border-white/[0.08]"
              }`}
            >
              <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-[#FF7548]">
                <span
                  className={`h-1.5 w-1.5 rounded-full transition-transform duration-300 ${
                    active ? "scale-150 bg-[#FF7548]" : "bg-[#FF7548]/60"
                  }`}
                />
                <span>{group.title}</span>
              </div>
              <p
                className={`mt-2 font-sans text-base leading-relaxed transition-colors ${
                  active ? "font-medium text-white" : "text-[#F5F5F2]/90"
                }`}
              >
                {group.items.join(" · ")}
              </p>
            </button>
          );
        })}
      </div>

      {/* CC-BY-4.0 Attribution */}
      <div className="pointer-events-auto relative z-30 px-6 pb-6 text-center font-mono text-[10px] text-[#929298]/60 md:absolute md:bottom-4 md:right-8 md:pb-0 md:text-right">
        3D CPU Model:{" "}
        <a
          href="https://sketchfab.com/3d-models/unmarked-processor-cpu-socket-hp-lp-anim-26d2147e082648949b9c703c514e6901"
          target="_blank"
          rel="noopener noreferrer"
          className="underline decoration-white/20 hover:text-[#F5F5F2]"
        >
          sliqixy
        </a>{" "}
        (CC-BY-4.0)
      </div>
    </section>
  );
}
