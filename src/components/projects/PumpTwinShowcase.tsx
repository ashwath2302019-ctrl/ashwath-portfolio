"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";
import type { PumpOperatingMode } from "@/components/projects/PumpTwin3DScene";
import type { ProjectItem } from "@/data/portfolio";
import MagneticButton from "@/components/ui/MagneticButton";

gsap.registerPlugin(ScrollTrigger);

const PumpTwin3DScene = dynamic(
  () => import("@/components/projects/PumpTwin3DScene"),
  { ssr: false }
);

const PUMP_TELEMETRY: Record<
  PumpOperatingMode,
  {
    label: string;
    rpm: string;
    temp: string;
    vibration: string;
    flow: string;
    pressure: string;
    color: string;
    graph: string;
  }
> = {
  normal: {
    label: "NORMAL",
    rpm: "1,450 RPM",
    temp: "42.0 °C",
    vibration: "1.1 mm/s",
    flow: "124 L/min",
    pressure: "4.2 bar",
    color: "#34D399",
    graph: "0,28 30,26 60,24 90,25 120,22 150,23 180,21 210,22 240,20",
  },
  warning: {
    label: "WARNING",
    rpm: "1,780 RPM",
    temp: "69.4 °C",
    vibration: "4.6 mm/s",
    flow: "89 L/min",
    pressure: "3.1 bar",
    color: "#FBBF24",
    graph: "0,26 30,20 60,25 90,14 120,21 150,12 180,18 210,11 240,15",
  },
  fault: {
    label: "FAULT",
    rpm: "0 RPM",
    temp: "91.8 °C",
    vibration: "0.0 mm/s",
    flow: "0 L/min",
    pressure: "0.2 bar",
    color: "#F87171",
    graph: "0,14 30,10 60,12 90,34 120,38 150,38 180,38 210,38 240,38",
  },
};

const ARCH_STEPS = [
  "Inlet → Chamber → Outlet (Illustrative Flow)",
  "IoT Sensors",
  "Cloud Telemetry",
  "Digital Twin Dashboard",
];

interface PumpTwinShowcaseProps {
  project: ProjectItem;
  onExplore: (project: ProjectItem) => void;
}

export default function PumpTwinShowcase({
  project,
  onExplore,
}: PumpTwinShowcaseProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasWrapRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef(0);

  const [progress, setProgress] = useState(0);
  const [mode, setMode] = useState<PumpOperatingMode>("normal");
  const [isMobile, setIsMobile] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [shouldRender3D, setShouldRender3D] = useState(false);
  const [isInView, setIsInView] = useState(true);
  const [webglSupported, setWebglSupported] = useState(true);
  const [activeArch, setActiveArch] = useState(0);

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

    const obs = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        setIsInView(entry.isIntersecting);
        if (entry.isIntersecting) {
          setShouldRender3D(true);
        }
      },
      { rootMargin: "700px 0px" }
    );
    if (sectionRef.current) obs.observe(sectionRef.current);

    return () => {
      window.removeEventListener("resize", check);
      mq.removeEventListener("change", onMq);
      obs.disconnect();
    };
  }, []);

  useEffect(() => {
    const id = setInterval(() => {
      setActiveArch((a) => (a + 1) % ARCH_STEPS.length);
    }, 750);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const mm = gsap.matchMedia();
    mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
      ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: "+=1500",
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
      const canvasWrap = canvasWrapRef.current;
      if (!canvasWrap) return;
      ScrollTrigger.create({
        trigger: canvasWrap,
        start: "top 92%",
        end: "bottom 25%",
        scrub: true,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          scrollRef.current = self.progress;
          setProgress(self.progress);
        },
      });
    });

    return () => mm.revert();
  }, []);

  const p = reducedMotion ? 0.85 : progress;
  const telemetry = PUMP_TELEMETRY[mode];

  const showArch = isMobile || reducedMotion || (p >= 0.45 && p < 0.92);
  const showDashboard = isMobile || reducedMotion || (p >= 0.68 && p < 0.95);

  const stageLabel =
    p < 0.2
      ? "01 / INDUSTRIAL REVEAL"
      : p < 0.45
      ? "02 / STUDIO LIGHTING"
      : p < 0.7
      ? "03 / DIGITAL TWIN & FLOW"
      : p < 0.9
      ? "04 / INTERACTIVE MONITORING"
      : "05 / TRANSITION";

  return (
    <section
      ref={sectionRef}
      className="relative min-h-screen w-full overflow-hidden border-t border-white/[0.06] bg-[#08090B]"
    >
      {/* Top Editorial Header (kept cleanly above pump in separate layer) */}
      <div className="pointer-events-none relative z-30 mx-auto max-w-[1400px] bg-gradient-to-b from-[#08090B] via-[#08090B]/80 to-transparent px-6 pb-6 pt-16 md:absolute md:inset-x-0 md:top-0 md:px-12 md:pt-20">
        <div className="mb-2 font-mono text-[11px] uppercase tracking-[0.24em] text-[#FF7548]">
          [ PROJECT 02 / {stageLabel} ]
        </div>
        <h2 className="font-cabinet text-3xl font-bold tracking-[-0.03em] text-[#F5F5F2] md:text-5xl">
          DIGITAL TWIN{" "}
          <span className="font-display font-medium text-[#C8CBD2]">
            Pump Monitoring System
          </span>
        </h2>
        <p className="mt-2 font-sans text-sm text-[#929298] md:text-base">
          Real-time intelligence for industrial equipment.
        </p>
      </div>

      {/* 3D Viewport */}
      <div
        ref={canvasWrapRef}
        className="relative aspect-[4/3] max-h-[340px] w-full sm:aspect-[16/10] sm:max-h-[380px] md:aspect-auto md:max-h-none md:h-screen"
      >
        <div className="absolute inset-0 z-10">
          {shouldRender3D && webglSupported ? (
            <PumpTwin3DScene
              scrollRef={scrollRef}
              mode={mode}
              reducedMotion={reducedMotion}
              isVisible={isInView}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <div className="rounded-2xl border border-white/10 bg-white/[0.02] px-6 py-4 font-mono text-xs uppercase tracking-widest text-[#929298]">
                Centrifugal Pump // Digital Twin
              </div>
            </div>
          )}
        </div>

        {/* Digital Twin Architecture Strip (65-95%) */}
        <div
          className={`pointer-events-none absolute inset-x-0 top-48 z-20 hidden justify-center transition-opacity duration-500 md:flex ${
            showArch ? "opacity-100" : "opacity-0"
          }`}
        >
          <div className="flex items-center gap-3 rounded-full border border-white/10 bg-[#08090B]/75 px-5 py-2 backdrop-blur-md">
            {ARCH_STEPS.map((step, i) => (
              <React.Fragment key={step}>
                <span
                  className={`font-mono text-[11px] transition-colors ${
                    activeArch === i
                      ? "font-medium text-[#38BDF8]"
                      : "text-[#929298]"
                  }`}
                >
                  {step}
                </span>
                {i < ARCH_STEPS.length - 1 && (
                  <span className="font-mono text-[10px] text-white/25">→</span>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* 80-95% Floating Monitoring Interface (Desktop) */}
        <div
          className={`pointer-events-auto absolute bottom-8 left-6 right-6 z-30 mx-auto hidden max-w-[1280px] items-end justify-between gap-6 transition-all duration-500 md:flex ${
            showDashboard
              ? "translate-y-0 opacity-100"
              : "pointer-events-none translate-y-6 opacity-0"
          }`}
        >
          <div className="w-full max-w-2xl rounded-2xl border border-white/10 bg-[#0B0C10]/85 p-5 backdrop-blur-xl">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: telemetry.color }}
                />
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#929298]">
                  Interactive Demonstration // Simulated Data
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                {(["normal", "warning", "fault"] as PumpOperatingMode[]).map(
                  (m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setMode(m)}
                      className={`rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-wider transition-all ${
                        mode === m
                          ? "border-white/40 bg-white/10 text-[#F5F5F2]"
                          : "border-white/10 text-[#929298] hover:text-[#F5F5F2]"
                      }`}
                      style={
                        mode === m
                          ? { borderColor: PUMP_TELEMETRY[m].color }
                          : undefined
                      }
                    >
                      {m}
                    </button>
                  )
                )}
              </div>
            </div>

            <div className="grid grid-cols-6 gap-3">
              {[
                { k: "RPM", v: telemetry.rpm },
                { k: "TEMP", v: telemetry.temp },
                { k: "VIBRATION", v: telemetry.vibration },
                { k: "FLOW RATE", v: telemetry.flow },
                { k: "PRESSURE", v: telemetry.pressure },
                { k: "STATUS", v: telemetry.label, col: telemetry.color },
              ].map((row) => (
                <div key={row.k}>
                  <div className="font-mono text-[9px] text-[#929298]">
                    {row.k}
                  </div>
                  <div
                    className="mt-0.5 font-cabinet text-base font-bold text-[#F5F5F2]"
                    style={row.col ? { color: row.col } : undefined}
                  >
                    {row.v}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 border-t border-white/[0.07] pt-3">
              <svg viewBox="0 0 240 42" className="h-9 w-full overflow-visible">
                <polyline
                  fill="none"
                  stroke={telemetry.color}
                  strokeWidth="1.8"
                  points={telemetry.graph}
                />
              </svg>
            </div>
          </div>

          <MagneticButton
            onClick={() => onExplore(project)}
            className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[#FF7548]/50 bg-[#FF7548]/10 px-6 py-3 font-mono text-xs uppercase tracking-wider text-[#F5F5F2] backdrop-blur-md transition-colors hover:bg-[#FF7548] hover:text-[#08090B]"
          >
            <span>Explore Case Study</span>
            <ArrowUpRight className="h-4 w-4" />
          </MagneticButton>
        </div>
      </div>

      {/* Mobile Flow Visualization + Monitoring Panel */}
      <div className="relative z-20 mx-auto max-w-[1400px] space-y-5 px-6 pb-16 pt-3 md:hidden">
        {/* Animated Flow Visualization */}
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 rounded-2xl border border-white/10 bg-[#0B0C10]/85 px-4 py-3">
          {ARCH_STEPS.map((step, i) => (
            <React.Fragment key={step}>
              <span
                className={`font-mono text-[10px] transition-colors ${
                  activeArch === i
                    ? "font-medium text-[#38BDF8]"
                    : "text-[#929298]"
                }`}
              >
                {step}
              </span>
              {i < ARCH_STEPS.length - 1 && (
                <span className="font-mono text-[10px] text-white/25">→</span>
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Interactive Simulated Telemetry + Normal / Warning / Fault Controls */}
        <div className="rounded-2xl border border-white/10 bg-[#0B0C10]/90 p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: telemetry.color }}
              />
              <span className="font-mono text-[10px] uppercase tracking-widest text-[#929298]">
                Simulated Telemetry
              </span>
            </div>
            <div className="flex gap-1.5">
              {(["normal", "warning", "fault"] as PumpOperatingMode[]).map(
                (m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMode(m)}
                    className={`rounded-full border px-2.5 py-1 font-mono text-[10px] uppercase transition-colors ${
                      mode === m
                        ? "border-white/40 bg-white/10 text-[#F5F5F2]"
                        : "border-white/10 text-[#929298]"
                    }`}
                    style={
                      mode === m
                        ? { borderColor: PUMP_TELEMETRY[m].color }
                        : undefined
                    }
                  >
                    {m}
                  </button>
                )
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {[
              { k: "RPM", v: telemetry.rpm },
              { k: "TEMP", v: telemetry.temp },
              { k: "VIBRATION", v: telemetry.vibration },
              { k: "FLOW RATE", v: telemetry.flow },
              { k: "PRESSURE", v: telemetry.pressure },
              { k: "STATUS", v: telemetry.label, col: telemetry.color },
            ].map((row) => (
              <div key={row.k}>
                <div className="font-mono text-[9px] text-[#929298]">
                  {row.k}
                </div>
                <div
                  className="mt-0.5 font-cabinet text-base font-bold text-[#F5F5F2]"
                  style={row.col ? { color: row.col } : undefined}
                >
                  {row.v}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 border-t border-white/[0.07] pt-3">
            <svg viewBox="0 0 240 42" className="h-9 w-full overflow-visible">
              <polyline
                fill="none"
                stroke={telemetry.color}
                strokeWidth="1.8"
                points={telemetry.graph}
              />
            </svg>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onExplore(project)}
          className="inline-flex items-center gap-2 rounded-full border border-[#FF7548]/50 bg-[#FF7548]/10 px-6 py-3 font-mono text-xs uppercase tracking-wider text-[#F5F5F2]"
        >
          <span>Explore Case Study</span>
          <ArrowUpRight className="h-4 w-4" />
        </button>
      </div>

      {/* CC-BY-4.0 Attribution */}
      <div className="pointer-events-auto relative z-30 px-6 pb-4 text-center font-mono text-[10px] text-[#929298]/60 md:absolute md:bottom-2 md:right-8 md:pb-0 md:text-right">
        3D Pump:{" "}
        <a
          href="https://sketchfab.com/3d-models/centrifugal-pump-4bf8042822444cddb86a628a683cc723"
          target="_blank"
          rel="noopener noreferrer"
          className="underline decoration-white/20 hover:text-[#F5F5F2]"
        >
          Yousef Waleed
        </a>{" "}
        (CC-BY-4.0)
      </div>
    </section>
  );
}
