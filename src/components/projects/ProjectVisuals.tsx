"use client";

import React, { useEffect, useState } from "react";
import { Sun, Activity, Check, ArrowRight, Cpu, Wifi } from "lucide-react";

/* -------------------------------------------------------------------------- */
/* 01. SOLAR PANEL DIGITAL TWIN                                               */
/* -------------------------------------------------------------------------- */
export function SolarTwinVisual() {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setTick((t) => (t + 1) % 100), 1200);
    return () => clearInterval(id);
  }, []);

  const voltage = (18.4 + Math.sin(tick * 0.7) * 0.3).toFixed(1);
  const current = (4.2 + Math.cos(tick * 0.5) * 0.2).toFixed(2);
  const temp = (41.2 + Math.sin(tick * 0.4) * 0.6).toFixed(1);

  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0B0C10] p-6 shadow-2xl">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[#FF7548]">
          <Sun className="h-3.5 w-3.5" />
          <span>Digital Twin // Live Telemetry</span>
        </div>
        <span className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-0.5 font-mono text-[10px] text-[#929298]">
          SIMULATED INTERFACE
        </span>
      </div>

      {/* 3D-Perspective Solar Array + ESP32 + MQTT Flow */}
      <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-12">
        <div className="relative flex flex-col items-center md:col-span-7">
          {/* Sunlight Beam */}
          <div className="mb-2 flex items-center gap-2 font-mono text-[10px] text-[#FFB392]">
            <span className="h-1.5 w-1.5 animate-ping rounded-full bg-[#FF7548]" />
            <span>SOLAR IRRADIANCE → PV ARRAY</span>
          </div>

          {/* Tilted 3D Solar Grid */}
          <div
            className="grid w-full max-w-[300px] grid-cols-4 gap-1.5 rounded-lg border border-[#FF7548]/40 bg-[#121622] p-2.5 shadow-[0_0_40px_rgba(255,117,72,0.12)]"
            style={{ transform: "perspective(650px) rotateX(22deg) rotateY(-10deg)" }}
          >
            {Array.from({ length: 12 }).map((_, i) => (
              <div
                key={i}
                className="relative h-10 overflow-hidden rounded-sm border border-sky-400/20 bg-gradient-to-br from-[#1B2A4A] to-[#0E172A]"
              >
                <div
                  className="absolute inset-0 bg-gradient-to-r from-transparent via-[#FF7548]/25 to-transparent transition-transform duration-1000"
                  style={{
                    transform: `translateX(${((tick + i * 10) % 200) - 100}%)`,
                  }}
                />
              </div>
            ))}
          </div>

          {/* ESP32 -> MQTT Flow */}
          <div className="mt-5 flex w-full max-w-[300px] items-center justify-between rounded-lg border border-white/10 bg-white/[0.02] px-3 py-2 font-mono text-[11px]">
            <span className="flex items-center gap-1.5 text-[#F5F5F2]">
              <Cpu className="h-3.5 w-3.5 text-[#FF7548]" />
              ESP32
            </span>
            <span className="h-px flex-1 mx-2 bg-gradient-to-r from-[#FF7548] via-[#FFB392] to-emerald-400 animate-pulse" />
            <span className="flex items-center gap-1.5 text-emerald-400">
              <Wifi className="h-3.5 w-3.5" />
              MQTT / HiveMQ
            </span>
          </div>
        </div>

        {/* Synchronized Telemetry Readout */}
        <div className="space-y-3 md:col-span-5">
          {[
            { label: "VOLTAGE", value: `${voltage} V`, bar: 78 },
            { label: "CURRENT", value: `${current} A`, bar: 66 },
            { label: "CELL TEMP", value: `${temp} °C`, bar: 54 },
          ].map((m) => (
            <div
              key={m.label}
              className="rounded-lg border border-white/[0.07] bg-white/[0.02] p-3"
            >
              <div className="flex items-center justify-between font-mono text-xs">
                <span className="text-[#929298]">{m.label}</span>
                <span className="font-medium text-[#F5F5F2]">{m.value}</span>
              </div>
              <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-[#FF7548] transition-all duration-700"
                  style={{ width: `${m.bar}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 02. PUMP MONITORING DIGITAL TWIN                                           */
/* -------------------------------------------------------------------------- */
type PumpState = "normal" | "warning" | "fault";

const PUMP_STATES: Record<
  PumpState,
  {
    label: string;
    color: string;
    badgeBg: string;
    rpm: string;
    flow: string;
    temp: string;
    spinDuration: string;
  }
> = {
  normal: {
    label: "NORMAL",
    color: "#34D399",
    badgeBg: "bg-emerald-500/15 text-emerald-400 border-emerald-500/40",
    rpm: "1,450 RPM",
    flow: "124 L/min",
    temp: "42 °C",
    spinDuration: "2.4s",
  },
  warning: {
    label: "WARNING",
    color: "#FBBF24",
    badgeBg: "bg-amber-500/15 text-amber-400 border-amber-500/40",
    rpm: "1,820 RPM",
    flow: "96 L/min",
    temp: "68 °C",
    spinDuration: "1.4s",
  },
  fault: {
    label: "FAULT",
    color: "#F87171",
    badgeBg: "bg-red-500/15 text-red-400 border-red-500/40",
    rpm: "0 RPM",
    flow: "0 L/min",
    temp: "91 °C",
    spinDuration: "0s",
  },
};

export function PumpTwinVisual() {
  const [state, setState] = useState<PumpState>("normal");
  const cfg = PUMP_STATES[state];

  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0B0C10] p-6 shadow-2xl">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[#929298]">
          <Activity className="h-3.5 w-3.5 text-[#FF7548]" />
          <span>Simulated Pump Twin</span>
        </div>

        {/* Interactive State Switcher */}
        <div className="flex items-center gap-1.5">
          {(["normal", "warning", "fault"] as PumpState[]).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setState(s)}
              className={`rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-wider transition-all ${
                state === s
                  ? PUMP_STATES[s].badgeBg
                  : "border-white/10 bg-white/[0.02] text-[#929298] hover:text-[#F5F5F2]"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-12">
        {/* Impeller & Pipe SVG */}
        <div className="flex flex-col items-center justify-center md:col-span-6">
          <svg viewBox="0 0 220 140" className="h-36 w-full max-w-[240px]">
            {/* Intake & Outlet Pipes */}
            <rect
              x="10"
              y="55"
              width="65"
              height="30"
              rx="4"
              fill="none"
              stroke="rgba(255,255,255,0.2)"
              strokeWidth="1.5"
            />
            <rect
              x="145"
              y="55"
              width="65"
              height="30"
              rx="4"
              fill="none"
              stroke="rgba(255,255,255,0.2)"
              strokeWidth="1.5"
            />
            {/* Fluid stream */}
            {state !== "fault" && (
              <line
                x1="15"
                y1="70"
                x2="205"
                y2="70"
                stroke={cfg.color}
                strokeWidth="3"
                strokeDasharray="8 6"
                className="animate-pulse"
              />
            )}
            {/* Pump Housing */}
            <circle
              cx="110"
              cy="70"
              r="42"
              fill="#0E1015"
              stroke={cfg.color}
              strokeWidth="2"
            />
            {/* Rotating Impeller */}
            <g
              style={{
                transformOrigin: "110px 70px",
                animation:
                  state === "fault"
                    ? "none"
                    : `spin ${cfg.spinDuration} linear infinite`,
              }}
            >
              {[0, 60, 120, 180, 240, 300].map((deg) => (
                <line
                  key={deg}
                  x1="110"
                  y1="70"
                  x2={110 + Math.cos((deg * Math.PI) / 180) * 30}
                  y2={70 + Math.sin((deg * Math.PI) / 180) * 30}
                  stroke={cfg.color}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              ))}
              <circle cx="110" cy="70" r="7" fill="#F5F5F2" />
            </g>
          </svg>
          <span
            className={`mt-2 rounded-full border px-3 py-0.5 font-mono text-[10px] tracking-widest ${cfg.badgeBg}`}
          >
            STATUS: {cfg.label}
          </span>
        </div>

        {/* Metrics */}
        <div className="space-y-2.5 md:col-span-6">
          {[
            { k: "MOTOR SPEED", v: cfg.rpm },
            { k: "FLOW RATE", v: cfg.flow },
            { k: "CASING TEMP", v: cfg.temp },
          ].map((row) => (
            <div
              key={row.k}
              className="flex items-center justify-between rounded-lg border border-white/[0.07] bg-white/[0.02] px-3.5 py-2.5 font-mono text-xs"
            >
              <span className="text-[#929298]">{row.k}</span>
              <span style={{ color: cfg.color }} className="font-medium">
                {row.v}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 03. PERSONAL FINANCE TRACKER (IVORY THEME)                                 */
/* -------------------------------------------------------------------------- */
const FINANCE_CATEGORIES = [
  { name: "Food & Dining", share: 38, color: "#FF7548", note: "Meals & Groceries" },
  { name: "Transport", share: 24, color: "#1A1B1F", note: "Commute & Fuel" },
  { name: "Utilities", share: 22, color: "#6E6E77", note: "Internet & Power" },
  { name: "Hardware & Gear", share: 16, color: "#D97757", note: "Components & Tools" },
];

export function FinanceTrackerVisual() {
  const [selected, setSelected] = useState(0);
  const active = FINANCE_CATEGORIES[selected];

  return (
    <div className="rounded-2xl border border-[#08090B]/10 bg-white/80 p-6 text-[#08090B] shadow-xl backdrop-blur-sm">
      <div className="mb-4 flex items-center justify-between border-b border-[#08090B]/10 pb-3">
        <span className="font-mono text-[11px] uppercase tracking-wider text-[#52525B]">
          Categories Module // Illustrative UI
        </span>
        <span className="font-mono text-[11px] font-medium text-[#FF7548]">
          {active.share}% Allocation
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {FINANCE_CATEGORIES.map((cat, idx) => {
          const isSel = selected === idx;
          return (
            <button
              key={cat.name}
              type="button"
              onClick={() => setSelected(idx)}
              className={`rounded-xl border p-3.5 text-left transition-all ${
                isSel
                  ? "border-[#FF7548] bg-[#F4F1EB] shadow-sm"
                  : "border-[#08090B]/10 bg-white hover:border-[#08090B]/30"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-display text-sm font-semibold text-[#08090B]">
                  {cat.name}
                </span>
                <span className="font-mono text-xs text-[#52525B]">
                  {cat.share}%
                </span>
              </div>
              <p className="mt-1 text-xs text-[#52525B]">{cat.note}</p>
              <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#08090B]/10">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${cat.share}%`, backgroundColor: cat.color }}
                />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 04. WE BUILD WEBSITE — ENQUIRY WORKFLOW                                    */
/* -------------------------------------------------------------------------- */
export function WeBuildWebsiteVisual() {
  const [step, setStep] = useState(0);
  const steps = [
    "01. Select Website Type",
    "02. Define Requirements",
    "03. Review & Submit",
    "04. Enquiry Confirmed",
  ];

  useEffect(() => {
    const id = setInterval(() => setStep((s) => (s + 1) % 4), 2000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0B0C10] shadow-2xl">
      {/* Browser Chrome */}
      <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#121318] px-4 py-2.5">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
        </div>
        <span className="font-mono text-[10px] text-[#929298]">
          enquiry-workflow // simulation
        </span>
        <span className="w-8" />
      </div>

      <div className="p-6">
        {/* Progress Stepper */}
        <div className="mb-5 flex items-center gap-2">
          {steps.map((label, i) => (
            <button
              key={label}
              type="button"
              onClick={() => setStep(i)}
              className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
                i <= step ? "bg-[#FF7548]" : "bg-white/10"
              }`}
              aria-label={label}
            />
          ))}
        </div>

        <div className="min-h-[120px] rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
          <div className="mb-2 font-mono text-xs text-[#FF7548]">
            {steps[step]}
          </div>

          {step === 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {["Portfolio", "Business Site", "Landing Page"].map((t, i) => (
                <span
                  key={t}
                  className={`rounded-lg border px-3 py-1.5 font-mono text-xs ${
                    i === 1
                      ? "border-[#FF7548] bg-[#FF7548]/15 text-[#F5F5F2]"
                      : "border-white/10 text-[#929298]"
                  }`}
                >
                  {t}
                </span>
              ))}
            </div>
          )}

          {step === 1 && (
            <div className="space-y-2 pt-1 font-mono text-xs text-[#929298]">
              <div className="rounded border border-white/10 bg-[#08090B] px-3 py-1.5 text-[#F5F5F2]">
                Scope: Responsive UI + Contact Workflow
              </div>
              <div className="rounded border border-white/10 bg-[#08090B] px-3 py-1.5">
                Timeline: Structured Delivery
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="flex items-center justify-between pt-2">
              <span className="font-mono text-xs text-[#929298]">
                Validating fields &amp; preparing brief...
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#FF7548] px-3 py-1 font-mono text-[11px] font-medium text-[#08090B]">
                Submit <ArrowRight className="h-3 w-3" />
              </span>
            </div>
          )}

          {step === 3 && (
            <div className="flex items-center gap-3 pt-2 text-emerald-400">
              <Check className="h-5 w-5" />
              <span className="font-mono text-xs">
                Enquiry submitted cleanly. Ready for discovery.
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
