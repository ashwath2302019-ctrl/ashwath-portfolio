"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, Award } from "lucide-react";
import type { SolarCondition } from "@/components/projects/SolarTwin3DScene";
import type { ProjectItem } from "@/data/portfolio";
import MagneticButton from "@/components/ui/MagneticButton";

gsap.registerPlugin(ScrollTrigger);

const SolarTwin3DScene = dynamic(
  () => import("@/components/projects/SolarTwin3DScene"),
  { ssr: false }
);

const TELEMETRY_DATA: Record<
  SolarCondition,
  {
    label: string;
    voltage: string;
    current: string;
    power: string;
    temp: string;
    health: string;
    statusColor: string;
    curvePoints: string;
  }
> = {
  normal: {
    label: "NORMAL",
    voltage: "18.6 V",
    current: "4.45 A",
    power: "82.8 W",
    temp: "41.2 °C",
    health: "98%",
    statusColor: "#38BDF8",
    curvePoints: "0,34 30,30 60,24 90,26 120,18 150,20 180,14 210,16 240,12",
  },
  shading: {
    label: "SHADING",
    voltage: "16.2 V",
    current: "1.85 A",
    power: "30.0 W",
    temp: "34.8 °C",
    health: "64%",
    statusColor: "#94A3B8",
    curvePoints: "0,22 30,28 60,36 90,38 120,34 150,39 180,35 210,37 240,36",
  },
  overheating: {
    label: "OVERHEATING",
    voltage: "16.8 V",
    current: "3.60 A",
    power: "60.5 W",
    temp: "74.5 °C",
    health: "71%",
    statusColor: "#FF7548",
    curvePoints: "0,28 30,22 60,25 90,15 120,19 150,10 180,14 210,8 240,11",
  },
};

const PIPELINE_NODES = [
  "Solar Panel",
  "Sensors",
  "ESP32",
  "MQTT",
  "HiveMQ Cloud",
  "Digital Twin",
];

interface SolarTwinShowcaseProps {
  project: ProjectItem;
  onExplore: (project: ProjectItem) => void;
}

export default function SolarTwinShowcase({
  project,
  onExplore,
}: SolarTwinShowcaseProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const scrollRef = useRef(0);

  const [progress, setProgress] = useState(0);
  const [condition, setCondition] = useState<SolarCondition>("normal");
  const [isMobile, setIsMobile] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [shouldRender3D, setShouldRender3D] = useState(false);
  const [activePacketNode, setActivePacketNode] = useState(0);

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
    const id = setInterval(() => {
      setActivePacketNode((n) => (n + 1) % PIPELINE_NODES.length);
    }, 650);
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
        end: "+=3000",
        pin: true,
        scrub: 0.6,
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
        start: "top 85%",
        end: "bottom 20%",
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

  const p = isMobile || reducedMotion ? 0.72 : progress;
  const telemetry = TELEMETRY_DATA[condition];

  const showArchitecture = isMobile || reducedMotion || (p >= 0.38 && p < 0.85);
  const showDashboard = isMobile || reducedMotion || (p >= 0.58 && p < 0.86);
  const showAchievement = isMobile || reducedMotion || p >= 0.84;

  return (
    <section
      ref={sectionRef}
      className="relative min-h-screen w-full overflow-hidden border-t border-white/[0.06] bg-[#08090B]"
    >
      {/* Top Editorial Header */}
      <div className="pointer-events-none relative z-30 mx-auto flex max-w-[1400px] items-start justify-between px-6 pt-16 md:absolute md:inset-x-0 md:top-0 md:px-12 md:pt-20">
        <div>
          <div className="mb-2 font-mono text-[11px] uppercase tracking-[0.24em] text-[#FF7548]">
            [ PROJECT 01 / FEATURED DIGITAL TWIN ]
          </div>
          <h2 className="font-cabinet text-3xl font-bold tracking-[-0.03em] text-[#F5F5F2] md:text-5xl">
            {project.title} —{" "}
            <span className="font-display font-medium text-[#C8CBD2]">
              {project.subtitle}
            </span>
          </h2>
        </div>
      </div>

      {/* 3D Viewport */}
      <div className="relative h-[380px] w-full md:h-screen">
        <div className="absolute inset-0 z-10">
          {shouldRender3D && (
            <SolarTwin3DScene
              scrollRef={scrollRef}
              condition={condition}
              reducedMotion={reducedMotion}
            />
          )}
        </div>

        {/* 40-85% Telemetry Architecture Flow */}
        <div
          className={`pointer-events-none absolute inset-x-0 top-36 z-20 hidden justify-center transition-opacity duration-500 md:flex ${
            showArchitecture ? "opacity-100" : "opacity-0"
          }`}
        >
          <div className="flex items-center gap-2 rounded-full border border-white/10 bg-[#08090B]/75 px-5 py-2 backdrop-blur-md">
            {PIPELINE_NODES.map((node, idx) => (
              <React.Fragment key={node}>
                <span
                  className={`font-mono text-[11px] tracking-wider transition-colors duration-300 ${
                    activePacketNode === idx
                      ? "font-medium text-[#38BDF8]"
                      : "text-[#929298]"
                  }`}
                >
                  {node}
                </span>
                {idx < PIPELINE_NODES.length - 1 && (
                  <span
                    className={`font-mono text-[10px] ${
                      activePacketNode === idx
                        ? "text-[#FF7548]"
                        : "text-white/20"
                    }`}
                  >
                    →
                  </span>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* 60-85% Floating Interactive Monitoring Dashboard (Desktop) */}
        <div
          className={`pointer-events-auto absolute bottom-8 left-6 right-6 z-30 mx-auto hidden max-w-[1280px] items-end justify-between gap-6 transition-all duration-500 md:flex ${
            showDashboard
              ? "translate-y-0 opacity-100"
              : "pointer-events-none translate-y-6 opacity-0"
          }`}
        >
          <div className="w-full max-w-xl rounded-2xl border border-white/10 bg-[#0B0C10]/85 p-5 backdrop-blur-xl">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: telemetry.statusColor }}
                />
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#929298]">
                  Simulated Telemetry
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                {(["normal", "shading", "overheating"] as SolarCondition[]).map(
                  (cond) => (
                    <button
                      key={cond}
                      type="button"
                      onClick={() => setCondition(cond)}
                      className={`rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-wider transition-all ${
                        condition === cond
                          ? "border-[#38BDF8]/60 bg-[#38BDF8]/15 text-[#F5F5F2]"
                          : "border-white/10 bg-white/[0.02] text-[#929298] hover:text-[#F5F5F2]"
                      }`}
                    >
                      {cond}
                    </button>
                  )
                )}
              </div>
            </div>

            <div className="grid grid-cols-5 gap-3">
              {[
                { k: "VOLTAGE", v: telemetry.voltage },
                { k: "CURRENT", v: telemetry.current },
                { k: "POWER", v: telemetry.power },
                { k: "TEMP", v: telemetry.temp },
                { k: "HEALTH", v: telemetry.health },
              ].map((m) => (
                <div key={m.k}>
                  <div className="font-mono text-[9px] text-[#929298]">
                    {m.k}
                  </div>
                  <div className="mt-0.5 font-cabinet text-lg font-bold text-[#F5F5F2]">
                    {m.v}
                  </div>
                </div>
              ))}
            </div>

            {/* Real-time-style Telemetry Graph */}
            <div className="mt-4 border-t border-white/[0.07] pt-3">
              <svg viewBox="0 0 240 44" className="h-10 w-full overflow-visible">
                <polyline
                  fill="none"
                  stroke={telemetry.statusColor}
                  strokeWidth="1.8"
                  points={telemetry.curvePoints}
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

        {/* 85-100% Achievement Reveal (Desktop) */}
        <div
          className={`pointer-events-auto absolute bottom-10 left-6 right-6 z-30 mx-auto hidden max-w-[1280px] items-end justify-between gap-6 transition-all duration-500 md:flex ${
            showAchievement && !showDashboard
              ? "translate-y-0 opacity-100"
              : "pointer-events-none translate-y-6 opacity-0"
          }`}
        >
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#F5C451]/40 bg-[#F5C451]/10 px-4 py-1.5 font-mono text-xs text-[#F5C451]">
              <Award className="h-4 w-4" />
              <span>BEST INNOVATION AWARD — Inter-College Hackathon</span>
            </div>
            <div className="mt-3 font-mono text-xs tracking-wider text-[#929298]">
              ESP32 / MQTT / HiveMQ Cloud / IoT Sensors / Digital Twin
            </div>
          </div>

          <MagneticButton
            onClick={() => onExplore(project)}
            className="inline-flex items-center gap-2 rounded-full bg-[#FF7548] px-6 py-3 font-mono text-xs font-medium uppercase tracking-wider text-[#08090B] transition-colors hover:bg-[#FFB392]"
          >
            <span>Explore Case Study</span>
            <ArrowUpRight className="h-4 w-4" />
          </MagneticButton>
        </div>
      </div>

      {/* Mobile Clean Interactive Dashboard & Achievement */}
      <div className="relative z-20 mx-auto max-w-[1400px] space-y-6 px-6 pb-16 pt-2 md:hidden">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#F5C451]/40 bg-[#F5C451]/10 px-3.5 py-1 font-mono text-[11px] text-[#F5C451]">
          <Award className="h-3.5 w-3.5" />
          <span>BEST INNOVATION AWARD — Inter-College Hackathon</span>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#0B0C10]/90 p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[10px] uppercase tracking-widest text-[#929298]">
              Simulated Telemetry
            </span>
            <div className="flex gap-1.5">
              {(["normal", "shading", "overheating"] as SolarCondition[]).map(
                (cond) => (
                  <button
                    key={cond}
                    type="button"
                    onClick={() => setCondition(cond)}
                    className={`rounded-full border px-2.5 py-1 font-mono text-[10px] uppercase ${
                      condition === cond
                        ? "border-[#38BDF8]/60 bg-[#38BDF8]/15 text-[#F5F5F2]"
                        : "border-white/10 text-[#929298]"
                    }`}
                  >
                    {cond}
                  </button>
                )
              )}
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <div className="font-mono text-[9px] text-[#929298]">VOLTAGE</div>
              <div className="font-cabinet text-lg font-bold text-[#F5F5F2]">
                {telemetry.voltage}
              </div>
            </div>
            <div>
              <div className="font-mono text-[9px] text-[#929298]">POWER</div>
              <div className="font-cabinet text-lg font-bold text-[#F5F5F2]">
                {telemetry.power}
              </div>
            </div>
            <div>
              <div className="font-mono text-[9px] text-[#929298]">TEMP</div>
              <div className="font-cabinet text-lg font-bold text-[#F5F5F2]">
                {telemetry.temp}
              </div>
            </div>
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

      {/* CC-BY-4.0 Model Attribution */}
      <div className="pointer-events-auto relative z-30 px-6 pb-4 text-center font-mono text-[10px] text-[#929298]/60 md:absolute md:bottom-2 md:right-8 md:pb-0 md:text-right">
        3D Solar Panel:{" "}
        <a
          href="https://sketchfab.com/3d-models/solar-panel-8f094196d83e43fb9865df4c7501a930"
          target="_blank"
          rel="noopener noreferrer"
          className="underline decoration-white/20 hover:text-[#F5F5F2]"
        >
          AERO3D
        </a>{" "}
        (CC-BY-4.0)
      </div>
    </section>
  );
}
