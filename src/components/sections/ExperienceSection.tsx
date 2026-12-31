"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PORTFOLIO_DATA } from "@/data/portfolio";
import type { MotorLoadMode } from "@/components/experience/Experience3DScene";
import TacbotTestingStage from "@/components/experience/TacbotTestingStage";

gsap.registerPlugin(ScrollTrigger);

const Experience3DScene = dynamic(
  () => import("@/components/experience/Experience3DScene"),
  { ssr: false }
);

const MOTOR_TELEMETRY: Record<
  MotorLoadMode,
  {
    label: string;
    rpm: string;
    torque: string;
    temp: string;
    load: string;
    efficiency: string;
    curve: string;
  }
> = {
  no_load: {
    label: "NO LOAD",
    rpm: "340 RPM",
    torque: "1.2 Nm",
    temp: "36 °C",
    load: "5%",
    efficiency: "84%",
    curve: "0,32 40,28 80,26 120,24 160,23 200,22",
  },
  partial_load: {
    label: "PARTIAL LOAD",
    rpm: "255 RPM",
    torque: "9.8 Nm",
    temp: "49 °C",
    load: "52%",
    efficiency: "88%",
    curve: "0,30 40,22 80,16 120,14 160,13 200,14",
  },
  full_load: {
    label: "FULL LOAD",
    rpm: "175 RPM",
    torque: "18.5 Nm",
    temp: "67 °C",
    load: "96%",
    efficiency: "79%",
    curve: "0,26 40,18 80,12 120,15 160,20 200,24",
  },
};

export default function ExperienceSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const signalRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef(0);

  const [progress, setProgress] = useState(0);
  const [loadMode, setLoadMode] = useState<MotorLoadMode>("partial_load");
  const [reducedMotion, setReducedMotion] = useState(false);
  const [shouldRenderMotor, setShouldRenderMotor] = useState(false);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onMq = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onMq);

    const mountObs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShouldRenderMotor(true);
          mountObs.disconnect();
        }
      },
      { rootMargin: "450px 0px" }
    );
    const viewObs = new IntersectionObserver(
      (entries) => {
        setInView(entries[0]?.isIntersecting ?? true);
      },
      { rootMargin: "100px 0px" }
    );
    if (sectionRef.current) {
      mountObs.observe(sectionRef.current);
      viewObs.observe(sectionRef.current);
    }

    return () => {
      mq.removeEventListener("change", onMq);
      mountObs.disconnect();
      viewObs.disconnect();
    };
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    const signal = signalRef.current;
    if (!section || !signal) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: section,
        start: "top 60%",
        end: "bottom 75%",
        scrub: true,
        onUpdate: (self) => {
          scrollRef.current = self.progress;
          setProgress(self.progress);
        },
      });

      gsap.fromTo(
        signal,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          scrollTrigger: {
            trigger: ".exp-timeline-wrap",
            start: "top 65%",
            end: "bottom 70%",
            scrub: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const activeExpIdx = progress < 0.5 ? 0 : 1;
  const showMotor = progress >= 0.5;
  const showMotorTelemetry = progress >= 0.72;
  const telemetry = MOTOR_TELEMETRY[loadMode];

  return (
    <section
      id="experience"
      ref={sectionRef}
      className="relative z-10 border-t border-white/[0.06] bg-[#08090B]/95 py-28 md:py-40"
    >
      <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-16 px-6 md:grid-cols-12 md:gap-12 md:px-12">
        {/* Sticky Left Column (Desktop 3D & Controls; hidden on mobile so each item shows its own visual inline) */}
        <div className="md:col-span-5">
          <div className="md:sticky md:top-24">
            <div className="mb-4 font-mono text-xs uppercase tracking-[0.22em] text-[#929298]">
              [ 03 / EXPERIENCE ]
            </div>
            <h2 className="font-display text-[clamp(2.25rem,4.6vw,4.2rem)] font-medium leading-[1.02] tracking-[-0.03em] text-[#F5F5F2]">
              Where I’ve
              <br />
              made an{" "}
              <span className="font-serif italic text-[#FF7548]">impact.</span>
            </h2>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#929298] md:text-base">
              From automated software quality engineering to physical electric
              vehicle hardware validation.
            </p>

            <div className="hidden md:block">
              {/* Tacbot AI: Floating 3D Browser Interface (0-50%) */}
              {!showMotor ? (
                <TacbotTestingStage
                  scrollProgress={progress}
                  reducedMotion={reducedMotion}
                />
              ) : (
                /* SPR EMF Innovations: EV Hub Motor 3D Stage (50-100%) */
                <>
                  <div className="relative mt-4 h-[360px] w-full md:h-[390px]">
                    {shouldRenderMotor && (
                      <Experience3DScene
                        scrollRef={scrollRef}
                        loadMode={loadMode}
                        reducedMotion={reducedMotion}
                        inView={inView}
                      />
                    )}
                  </div>

                  {/* Simulated Motor Load Testing Controls */}
                  <div
                    className={`mt-2 transition-all duration-500 ${
                      showMotorTelemetry
                        ? "translate-y-0 opacity-100"
                        : "pointer-events-none translate-y-3 opacity-0"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-4">
                      <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#FF7548]">
                        Simulated Motor Load Test
                      </span>
                      <div className="flex gap-1.5">
                        {(
                          ["no_load", "partial_load", "full_load"] as MotorLoadMode[]
                        ).map((mode) => (
                          <button
                            key={mode}
                            type="button"
                            onClick={() => setLoadMode(mode)}
                            className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase transition-colors ${
                              loadMode === mode
                                ? "border-[#FF7548] bg-[#FF7548]/15 text-[#F5F5F2]"
                                : "border-white/10 text-[#929298] hover:text-[#F5F5F2]"
                            }`}
                          >
                            {MOTOR_TELEMETRY[mode].label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="mt-3 grid grid-cols-5 gap-2">
                      {[
                        { k: "RPM", v: telemetry.rpm },
                        { k: "TORQUE", v: telemetry.torque },
                        { k: "TEMP", v: telemetry.temp },
                        { k: "LOAD", v: telemetry.load },
                        { k: "EFF", v: telemetry.efficiency },
                      ].map((m) => (
                        <div key={m.k}>
                          <div className="font-mono text-[9px] text-[#929298]">
                            {m.k}
                          </div>
                          <div className="font-cabinet text-sm font-bold text-[#F5F5F2]">
                            {m.v}
                          </div>
                        </div>
                      ))}
                    </div>

                    <svg viewBox="0 0 200 38" className="mt-2 h-8 w-full">
                      <polyline
                        fill="none"
                        stroke="#FF7548"
                        strokeWidth="1.6"
                        points={telemetry.curve}
                      />
                    </svg>
                  </div>

                  <div className="mt-4 font-mono text-[10px] leading-relaxed text-[#929298]/60">
                    3D Model: 250W Hub Motor by{" "}
                    <a
                      href="https://sketchfab.com/3d-models/250w-hub-motor-f3c67ee4f22145f9ad0421456e961d86"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline decoration-white/20 hover:text-[#F5F5F2]"
                    >
                      Syed Bilal
                    </a>{" "}
                    (CC-BY-NC-4.0 · non-commercial preview)
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Vertical Timeline */}
        <div className="exp-timeline-wrap relative pl-8 md:col-span-7 md:pl-12">
          <div className="absolute bottom-0 left-0 top-2 w-px bg-white/10" />
          <div
            ref={signalRef}
            className="absolute left-0 top-2 h-full w-[2px] -translate-x-[0.5px] origin-top bg-gradient-to-b from-[#FF7548] via-[#FFB392] to-[#FF7548] shadow-[0_0_12px_rgba(255,117,72,0.75)]"
          />

          <div className="space-y-32">
            {PORTFOLIO_DATA.experiences.map((exp, idx) => {
              const isActive = activeExpIdx === idx;
              return (
                <article key={exp.id} className="relative">
                  <span className="absolute -left-8 top-2 flex h-3 w-3 -translate-x-[5.5px] items-center justify-center md:-left-12">
                    <span
                      className={`h-2.5 w-2.5 rounded-full border transition-all duration-300 ${
                        isActive
                          ? "scale-125 border-[#FF7548] bg-[#FF7548] shadow-[0_0_10px_rgba(255,117,72,0.9)]"
                          : "border-[#FF7548] bg-[#08090B]"
                      }`}
                    />
                  </span>

                  <div className="mb-3 flex flex-wrap items-center gap-3 font-mono text-xs uppercase tracking-[0.2em] text-[#FF7548]">
                    <span>{exp.index}</span>
                    <span className="text-white/20">/</span>
                    <span className="text-[#929298]">{exp.period}</span>
                  </div>

                  <h3 className="font-display text-3xl font-semibold tracking-tight text-[#F5F5F2] md:text-4xl">
                    {exp.company}
                  </h3>
                  <p className="mt-1.5 text-lg font-medium text-[#FFB392]">
                    {exp.role}{" "}
                    <span className="text-sm font-normal text-[#929298]">
                      — {exp.location}
                    </span>
                  </p>

                  <ul className="mt-6 space-y-3.5">
                    {exp.highlights.map((h) => (
                      <li
                        key={h}
                        className="flex items-start gap-3 text-sm leading-relaxed text-[#929298] md:text-base"
                      >
                        <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#FF7548]" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-7 flex flex-wrap gap-2">
                    {exp.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full border border-white/10 bg-white/[0.02] px-3 py-1 font-mono text-xs text-[#929298]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  {/* Mobile Inline Visuals: Tacbot AI -> Browser; SPR EMF -> Hub Motor */}
                  <div className="mt-8 md:hidden">
                    {idx === 0 ? (
                      <TacbotTestingStage
                        scrollProgress={1}
                        reducedMotion={reducedMotion}
                      />
                    ) : (
                      <div className="space-y-4">
                        <div className="relative h-[280px] w-full">
                          {shouldRenderMotor && (
                            <Experience3DScene
                              scrollRef={scrollRef}
                              loadMode={loadMode}
                              reducedMotion={reducedMotion}
                              inView={inView}
                            />
                          )}
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {(
                            ["no_load", "partial_load", "full_load"] as MotorLoadMode[]
                          ).map((mode) => (
                            <button
                              key={mode}
                              type="button"
                              onClick={() => setLoadMode(mode)}
                              className={`min-h-[36px] rounded-full border px-3 py-1 font-mono text-[10px] uppercase ${
                                loadMode === mode
                                  ? "border-[#FF7548] bg-[#FF7548]/15 text-[#F5F5F2]"
                                  : "border-white/10 text-[#929298]"
                              }`}
                            >
                              {MOTOR_TELEMETRY[mode].label}
                            </button>
                          ))}
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                          <div>
                            <div className="font-mono text-[9px] text-[#929298]">
                              RPM
                            </div>
                            <div className="font-cabinet text-sm font-bold text-[#F5F5F2]">
                              {telemetry.rpm}
                            </div>
                          </div>
                          <div>
                            <div className="font-mono text-[9px] text-[#929298]">
                              TORQUE
                            </div>
                            <div className="font-cabinet text-sm font-bold text-[#F5F5F2]">
                              {telemetry.torque}
                            </div>
                          </div>
                          <div>
                            <div className="font-mono text-[9px] text-[#929298]">
                              EFF
                            </div>
                            <div className="font-cabinet text-sm font-bold text-[#F5F5F2]">
                              {telemetry.efficiency}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
