"use client";

import React, { useEffect, useRef, useState } from "react";
import { CheckCircle2, Code2, Globe, MousePointer2, RotateCcw } from "lucide-react";

interface TacbotTestingStageProps {
  scrollProgress: number; // 0..1 within Experience section
  reducedMotion: boolean;
}

const ASSERTIONS = [
  "Case-to-Alert conversion",
  "Multi-case processing",
  "Cancellation validation",
  "Selection boundary validation",
  "API schema validation",
];

export default function TacbotTestingStage({
  scrollProgress,
  reducedMotion,
}: TacbotTestingStageProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const sheenRef = useRef<HTMLDivElement>(null);

  const [replayOffset, setReplayOffset] = useState<number | null>(null);
  const [autoPhase, setAutoPhase] = useState(0);

  // Replay timer (3.6s) when user clicks Replay Demo
  useEffect(() => {
    if (replayOffset === null) return;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / 3600);
      setAutoPhase(p);
      if (p < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setReplayOffset(null);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [replayOffset]);

  // Subtle spring-damped 3D hover tilt (max 3 degrees) + reflective edge highlight
  useEffect(() => {
    if (
      typeof window === "undefined" ||
      window.matchMedia("(pointer: coarse)").matches ||
      reducedMotion
    ) {
      return;
    }

    let targetX = 0;
    let targetY = 0;
    let curX = 0;
    let curY = 0;
    let raf = 0;

    const onMove = (e: MouseEvent) => {
      const el = stageRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / Math.max(1, r.width) - 0.5) * 2;
      const ny = ((e.clientY - r.top) / Math.max(1, r.height) - 0.5) * 2;
      if (Math.abs(nx) <= 1.3 && Math.abs(ny) <= 1.3) {
        targetX = Math.max(-1, Math.min(1, nx));
        targetY = Math.max(-1, Math.min(1, ny));
      } else {
        targetX = 0;
        targetY = 0;
      }
    };

    const onLeave = () => {
      targetX = 0;
      targetY = 0;
    };

    const tick = () => {
      curX += (targetX - curX) * 0.08;
      curY += (targetY - curY) * 0.08;

      if (tiltRef.current) {
        const rotY = curX * 3.0;
        const rotX = -curY * 2.4;
        tiltRef.current.style.transform = `perspective(1200px) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
      }
      if (sheenRef.current) {
        sheenRef.current.style.background = `radial-gradient(circle at ${
          50 + curX * 35
        }% ${50 + curY * 35}%, rgba(255,255,255,0.08), transparent 60%)`;
      }
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, [reducedMotion]);

  // Map Experience scroll (0..0.48) -> demo phase (0..1)
  const scrollPhase = reducedMotion
    ? 1
    : Math.min(1, Math.max(0, scrollProgress / 0.42));
  const phase = replayOffset !== null ? autoPhase : scrollPhase;

  // Scroll-driven subtle layer separation that settles back together
  const layerSpread = reducedMotion
    ? 0
    : Math.sin(Math.min(1, scrollPhase) * Math.PI) * 14;

  const case104Selected = phase >= 0.18;
  const case105Selected = phase >= 0.28;
  const convertClicked = phase >= 0.4;
  const apiActive = phase >= 0.42 && phase < 0.92;
  const allPassed = phase >= 0.88;

  // Cursor position across CASE-104 -> CASE-105 -> Convert button
  const cursorPos =
    phase < 0.24
      ? { left: "34%", top: "36%" }
      : phase < 0.36
      ? { left: "36%", top: "54%" }
      : { left: "26%", top: "76%" };

  return (
    <div ref={stageRef} className="relative mt-6 w-full select-none">
      {/* 3D Tilt Wrapper */}
      <div
        ref={tiltRef}
        className="relative w-full transition-transform duration-100 ease-out will-change-transform"
      >
        {/* Background Layer 1 (Top-Left): Playwright TypeScript Code Editor */}
        <div
          className="mb-3 hidden rounded-xl border border-white/10 bg-[#0A0B0F]/90 p-3 shadow-xl backdrop-blur-md transition-transform duration-300 sm:block"
          style={{
            transform: `translate3d(${-layerSpread * 0.6}px, ${-layerSpread * 0.3}px, 0)`,
          }}
        >
          <div className="mb-1.5 flex items-center justify-between font-mono text-[10px] text-[#929298]">
            <span className="flex items-center gap-1.5 text-[#F5F5F2]">
              <Code2 className="h-3 w-3 text-[#FF7548]" />
              case-to-alert.spec.ts
            </span>
            <span className={phase >= 0.1 ? "text-[#FF7548]" : "text-[#929298]"}>
              {phase >= 0.1 ? "EXECUTING" : "READY"}
            </span>
          </div>
          <pre className="overflow-x-hidden font-mono text-[10px] leading-relaxed text-[#929298]">
            <code>
              <span className="text-[#FF7548]">await</span> page.getByTestId(
              <span className="text-[#F5F5F2]">&apos;CASE-104&apos;</span>).click();{"\n"}
              <span className="text-[#FF7548]">await</span> page.getByRole(
              <span className="text-[#F5F5F2]">&apos;button&apos;</span>, {"{ name: "}
              <span className="text-[#F5F5F2]">&apos;Convert to Alert&apos;</span>
              {" }"}).click();
            </code>
          </pre>
        </div>

        {/* Main Foreground Floating Browser Interface */}
        <div className="relative overflow-hidden rounded-2xl border border-white/15 bg-[#0B0C10]/90 p-4 shadow-[0_24px_60px_rgba(0,0,0,0.65)] backdrop-blur-xl sm:p-5">
          {/* Gentle reflective edge highlight */}
          <div
            ref={sheenRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0"
          />

          {/* Browser Chrome */}
          <div className="relative z-10 mb-3.5 flex items-center justify-between border-b border-white/[0.08] pb-2.5">
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-white/25" />
              <span className="h-2 w-2 rounded-full bg-white/25" />
              <span className="h-2 w-2 rounded-full bg-white/25" />
              <span className="ml-2 font-mono text-[10px] uppercase tracking-wider text-[#F5F5F2]">
                PLAYWRIGHT TEST RUNNER
              </span>
            </div>
            <span className="rounded border border-white/10 bg-white/[0.03] px-2 py-0.5 font-mono text-[9px] text-[#929298]">
              ILLUSTRATIVE DEMO
            </span>
          </div>

          {/* Browser Content Grid */}
          <div className="relative z-10 grid grid-cols-1 gap-4 sm:grid-cols-12">
            {/* Left: Case Selection + Convert Action */}
            <div className="relative space-y-2 sm:col-span-5">
              {[
                { id: "CASE-104", active: case104Selected },
                { id: "CASE-105", active: case105Selected },
              ].map((c) => (
                <div
                  key={c.id}
                  className={`flex items-center justify-between rounded-lg border px-2.5 py-2 font-mono text-[11px] transition-all duration-300 ${
                    c.active
                      ? "border-[#FF7548]/70 bg-[#FF7548]/15 text-[#F5F5F2]"
                      : "border-white/10 bg-white/[0.02] text-[#929298]"
                  }`}
                >
                  <span>{c.id}</span>
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      c.active ? "bg-[#FF7548]" : "bg-white/20"
                    }`}
                  />
                </div>
              ))}

              <div
                className={`mt-1 flex items-center justify-center rounded-lg border px-3 py-2 font-mono text-[11px] font-medium transition-all duration-300 ${
                  convertClicked
                    ? "border-[#FF7548] bg-[#FF7548] text-[#08090B]"
                    : "border-white/15 bg-white/[0.04] text-[#F5F5F2]"
                }`}
              >
                {convertClicked ? "Converting → Alert" : "Convert to Alert"}
              </div>

              {/* Animated Cursor */}
              {phase > 0.06 && phase < 0.52 && !reducedMotion && (
                <MousePointer2
                  className="pointer-events-none absolute z-20 h-4 w-4 text-[#F5F5F2] drop-shadow-[0_2px_6px_rgba(0,0,0,0.8)] transition-all duration-500"
                  style={cursorPos}
                />
              )}
            </div>

            {/* Right: 5 Sequential Assertions */}
            <div className="space-y-1.5 sm:col-span-7">
              {ASSERTIONS.map((label, i) => {
                const passed = phase >= 0.45 + i * 0.08;
                return (
                  <div
                    key={label}
                    className={`flex items-center gap-2 rounded-md border px-2.5 py-1.5 font-mono text-[11px] transition-all duration-300 ${
                      passed
                        ? "border-emerald-500/35 bg-emerald-500/[0.08] text-[#F5F5F2]"
                        : "border-white/[0.05] bg-white/[0.01] text-[#929298]/50"
                    }`}
                  >
                    <CheckCircle2
                      className={`h-3.5 w-3.5 shrink-0 ${
                        passed ? "text-emerald-400" : "text-white/15"
                      }`}
                    />
                    <span className="truncate">{label}</span>
                  </div>
                );
              })}

              <div
                className={`mt-2 flex items-center justify-between rounded-md border px-3 py-1.5 font-mono text-[11px] font-semibold transition-all duration-300 ${
                  allPassed
                    ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-400"
                    : "border-white/[0.06] bg-white/[0.02] text-[#929298]/60"
                }`}
              >
                <span>{allPassed ? "5 TESTS PASSED" : "Running suite..."}</span>
                {allPassed && <span>100%</span>}
              </div>
            </div>
          </div>
        </div>

        {/* Background Layer 2 (Bottom-Right): API Request & Response + Orange Data Pulse */}
        <div
          className="relative mt-3 rounded-xl border border-white/10 bg-[#0A0B0F]/90 p-3 shadow-xl backdrop-blur-md transition-transform duration-300"
          style={{
            transform: `translate3d(${layerSpread * 0.6}px, ${layerSpread * 0.3}px, 0)`,
          }}
        >
          {/* Orange Data Pulse Indicator */}
          {apiActive && !reducedMotion && (
            <div className="mb-2 h-0.5 w-full overflow-hidden rounded-full bg-white/10">
              <div className="h-full w-1/3 animate-pulse rounded-full bg-gradient-to-r from-transparent via-[#FF7548] to-transparent" />
            </div>
          )}

          <div className="flex items-center justify-between font-mono text-[10px]">
            <span className="flex items-center gap-1.5 text-[#F5F5F2]">
              <Globe className="h-3 w-3 text-[#FF7548]" />
              POST /api/alerts/convert
            </span>
            <span
              className={
                allPassed
                  ? "text-emerald-400"
                  : convertClicked
                  ? "text-[#FF7548]"
                  : "text-[#929298]"
              }
            >
              {allPassed ? "200 OK · 2 alerts created" : convertClicked ? "202 PROCESSING" : "IDLE"}
            </span>
          </div>
        </div>
      </div>

      {/* Footer / Replay Demo */}
      <div className="mt-3 flex items-center justify-between">
        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#929298]">
          Illustrative Demo · Fictional Data
        </span>
        <button
          type="button"
          onClick={() => setReplayOffset(Date.now())}
          className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.03] px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-[#F5F5F2] transition-colors hover:border-[#FF7548] hover:text-[#FF7548]"
        >
          <RotateCcw className="h-3 w-3" />
          <span>Replay Demo</span>
        </button>
      </div>
    </div>
  );
}
